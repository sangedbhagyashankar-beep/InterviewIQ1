import { test } from "node:test"
import assert from "node:assert/strict"
import { summariseProgress } from "../services/progress.service.js"
import { offlineEvaluation, offlineQuestions, offlineResume } from "../services/offline.service.js"
import { askAi, parseJson, readEvaluation, readQuestions, readResume, withFallback } from "../services/ai.service.js"
import { createServer } from "node:http"

const interview = (finalScore, correctness) => ({
    finalScore, role: "Developer", createdAt: new Date(),
    questions: [{ confidence: 8, communication: 7, correctness }],
})

test("progress finds the weakest skill and the latest change", () => {
    const summary = summariseProgress([interview(5, 3), interview(7, 5)])
    assert.equal(summary.focus.skill, "correctness")
    assert.equal(summary.averageScore, 6)
    assert.equal(summary.bestScore, 7)
    assert.equal(summary.change, 2)
})

test("progress is empty for a new user", () => {
    const summary = summariseProgress([])
    assert.equal(summary.completed, 0)
    assert.equal(summary.focus, null)
    assert.equal(summary.change, null)
})

test("offline rules give five questions, bounded scores and resume skills", () => {
    assert.equal(offlineQuestions("Developer", "HR").length, 5)
    assert.ok(offlineEvaluation("word ".repeat(500)).finalScore <= 10)
    assert.deepEqual(offlineResume("Built apps with React and MongoDB").skills, ["React", "MongoDB"])
})

test("AI JSON is read even with extra text around it", () => {
    assert.deepEqual(parseJson('Here you go: {"finalScore": 7} thanks'), { finalScore: 7 })
})

test("calls Groq with the key and reads its reply", async () => {
    let received
    const server = createServer((req, res) => {
        let body = ""
        req.on("data", (chunk) => (body += chunk))
        req.on("end", () => {
            received = { url: req.url, auth: req.headers.authorization, body: JSON.parse(body) }
            res.setHeader("content-type", "application/json")
            res.end(JSON.stringify({ choices: [{ message: { content: " hello " } }] }))
        })
    })
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
    process.env.GROQ_URL = `http://127.0.0.1:${server.address().port}/`
    process.env.GROQ_API_KEY = "test-key"
    process.env.GROQ_MODEL = "openai/gpt-oss-120b"
    try {
        assert.equal(await askAi([{ role: "user", content: "hi" }], { json: true }), "hello")
        assert.equal(received.url, "/chat/completions")
        assert.equal(received.auth, "Bearer test-key")
        assert.deepEqual(received.body, {
            model: "openai/gpt-oss-120b",
            messages: [{ role: "user", content: "hi" }],
            reasoning_effort: "low",
            include_reasoning: false,
            response_format: { type: "json_object" },
        })
    } finally {
        server.close()
    }
})

test("falls back to offline rules when Groq cannot be reached", async () => {
    process.env.GROQ_URL = "http://127.0.0.1:1"
    process.env.GROQ_API_KEY = "test-key"
    assert.equal(await withFallback(() => askAi([]), () => "offline"), "offline")
})

test("tidies and checks replies from small models", () => {
    const questions = readQuestions("Here are the questions:\n1. What is React?\n2) What is Node?\n- Explain REST.\nWhat is Git?\n5. What is SQL?")
    assert.deepEqual(questions, ["What is React?", "What is Node?", "Explain REST.", "What is Git?", "What is SQL?"])
    assert.throws(() => readQuestions("Sorry, I cannot help."))
    assert.deepEqual(readResume('{"skills": ["React"], "projects": [{"name": "Shop", "about": "Store"}]}'),
        { role: "", experience: "", projects: ["Shop - Store"], skills: ["React"] })
    assert.throws(() => readEvaluation('{"feedback": "Good"}'))
})

test("progress does not invent a weakest skill when all are level", () => {
    const level = { finalScore: 6, role: "Developer", createdAt: new Date(), questions: [{ confidence: 6, communication: 6, correctness: 6 }] }
    assert.equal(summariseProgress([level]).focus.skill, null)
})
