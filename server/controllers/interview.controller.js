import { isValidObjectId } from "mongoose"
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs"
import Interview from "../models/interview.model.js"
import User from "../models/user.model.js"
import { INTERVIEW_COST } from "../constants/credits.js"
import { askAi, readEvaluation, readQuestions, readResume, withFallback } from "../services/ai.service.js"
import { summariseProgress } from "../services/progress.service.js"
import { offlineEvaluation, offlineQuestions, offlineResume } from "../services/offline.service.js"
import { EVALUATION_PROMPT, QUESTION_PROMPT, RESUME_PROMPT } from "../services/prompts.js"
import HttpError from "../utils/httpError.js"

const DIFFICULTY = ["easy", "easy", "medium", "medium", "hard"]
const TIME_LIMITS = [60, 60, 90, 90, 120]
// Extra seconds that allow for network delay when an answer is auto-submitted.
const GRACE_SECONDS = 10

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "")
const list = (value) => (Array.isArray(value) ? value.map(String).slice(0, 20).join(", ") : "")
const chat = (system, user) => [{ role: "system", content: system }, { role: "user", content: user }]
const clamp = (value) => Math.min(10, Math.max(0, Number(value) || 0))
const average = (questions, key) =>
    Number((questions.reduce((sum, q) => sum + (q[key] || 0), 0) / (questions.length || 1)).toFixed(1))

// Every lookup includes userId, so one user can never open another user's interview.
const findOwnInterview = async (id, userId) => {
    const interview = isValidObjectId(id) ? await Interview.findOne({ _id: id, userId }) : null
    if (!interview) throw new HttpError(404, "Interview not found")
    return interview
}

const buildReport = ({ finalScore, questions }) => ({
    finalScore: Number(finalScore.toFixed(1)),
    confidence: average(questions, "confidence"),
    communication: average(questions, "communication"),
    correctness: average(questions, "correctness"),
    questionWiseScore: questions,
})

const extractPdfText = async (buffer) => {
    try {
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise
        let result = ""
        for (let number = 1; number <= Math.min(pdf.numPages, 10); number++) {
            const content = await (await pdf.getPage(number)).getTextContent()
            result += content.items.map((item) => item.str).join(" ") + "\n"
        }
        return result.replace(/\s+/g, " ").trim().slice(0, 8000)
    } catch {
        throw new HttpError(400, "Could not read this PDF")
    }
}

export const analyzeResume = async (req, res) => {
    if (!req.file) throw new HttpError(400, "Resume is required")
    const resumeText = await extractPdfText(req.file.buffer)

    const data = await withFallback(
        async () => readResume(await askAi(chat(RESUME_PROMPT, resumeText), { json: true })),
        () => offlineResume(resumeText),
    )
    return res.json({ ...data, resumeText })
}

export const generateQuestion = async (req, res) => {
    const body = req.body || {}
    const role = text(body.role, 100)
    const experience = text(body.experience, 100)
    const { mode } = body
    if (!role || !experience || !["HR", "Technical"].includes(mode)) {
        throw new HttpError(400, "Role, experience and a valid mode are required")
    }
    const resumeText = text(body.resumeText, 8000)
    const prompt = `Role: ${role}\nExperience: ${experience}\nMode: ${mode}\nProjects: ${list(body.projects)}\nSkills: ${list(body.skills)}\nResume: ${resumeText}`

    // Take the credits first, in one step, so two requests cannot spend the same credits.
    const user = await User.findOneAndUpdate(
        { _id: req.userId, credits: { $gte: INTERVIEW_COST } },
        { $inc: { credits: -INTERVIEW_COST } },
        { returnDocument: "after" },
    )
    if (!user) throw new HttpError(402, `Not enough credits. ${INTERVIEW_COST} are required.`)

    try {
        const questions = await withFallback(
            async () => readQuestions(await askAi(chat(QUESTION_PROMPT, prompt))),
            () => offlineQuestions(role, mode),
        )

        const interview = await Interview.create({
            userId: user._id,
            role,
            experience,
            mode,
            resumeText,
            questions: questions.map((question, i) => ({ question, difficulty: DIFFICULTY[i], timeLimit: TIME_LIMITS[i] })),
        })

        return res.status(201).json({
            interviewId: interview._id,
            creditsLeft: user.credits,
            userName: user.name,
            questions: interview.questions,
        })
    } catch (error) {
        await User.updateOne({ _id: user._id }, { $inc: { credits: INTERVIEW_COST } })
        throw error
    }
}

// Looks up one unfinished question of the signed-in user's interview.
const findOpenQuestion = async ({ interviewId, questionIndex } = {}, userId) => {
    const interview = await findOwnInterview(interviewId, userId)
    const question = Number.isInteger(questionIndex) ? interview.questions[questionIndex] : null
    if (!question) throw new HttpError(400, "Invalid question number")
    if (interview.status === "completed") throw new HttpError(409, "This interview is already finished")
    return { interview, question }
}

const secondsSince = (date) => (Date.now() - date.getTime()) / 1000

// The server records when a question was shown, so the time limit cannot be faked by the browser.
export const startQuestion = async (req, res) => {
    const { interview, question } = await findOpenQuestion(req.body, req.userId)
    if (!question.askedAt) {
        question.askedAt = new Date()
        await interview.save()
    }
    const timeLeft = Math.max(0, Math.round(question.timeLimit - secondsSince(question.askedAt)))
    return res.json({ timeLeft })
}

const evaluate = (question, late) => {
    if (!question.answer) return { feedback: "You did not submit an answer." }
    if (late) return { feedback: "Time limit exceeded. Answer not evaluated." }
    return withFallback(
        async () => readEvaluation(await askAi(chat(EVALUATION_PROMPT, `Question: ${question.question}\nAnswer: ${question.answer}`), { json: true })),
        () => offlineEvaluation(question.answer),
    )
}

export const submitAnswer = async (req, res) => {
    const { interview, question } = await findOpenQuestion(req.body, req.userId)
    // A repeated request gets the first result back, so an answer cannot be replaced later.
    if (question.feedback) return res.json({ feedback: question.feedback })
    if (!question.askedAt) throw new HttpError(409, "This question has not been started")

    question.answer = text(req.body.answer, 3000)
    const result = await evaluate(question, secondsSince(question.askedAt) > question.timeLimit + GRACE_SECONDS)

    question.confidence = clamp(result.confidence)
    question.communication = clamp(result.communication)
    question.correctness = clamp(result.correctness)
    question.score = clamp(result.finalScore)
    question.feedback = text(result.feedback, 300) || "No feedback was returned."
    await interview.save()

    return res.json({ feedback: question.feedback })
}

export const finishInterview = async (req, res) => {
    const interview = await findOwnInterview(req.body?.interviewId, req.userId)
    interview.finalScore = average(interview.questions, "score")
    interview.status = "completed"
    await interview.save()
    return res.json(buildReport(interview))
}

export const getMyInterviews = async (req, res) => {
    const interviews = await Interview.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .select("role experience mode finalScore status createdAt")
    return res.json(interviews)
}

export const getMyProgress = async (req, res) => {
    const interviews = await Interview.find({ userId: req.userId, status: "completed" })
        .sort({ createdAt: 1 })
        .select("role finalScore createdAt questions")
    return res.json(summariseProgress(interviews))
}

export const getInterviewReport = async (req, res) => {
    const interview = await findOwnInterview(req.params.id, req.userId)
    return res.json(buildReport(interview))
}
