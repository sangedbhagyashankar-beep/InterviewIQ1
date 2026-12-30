import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { upload } from "../middlewares/upload.js"
import {
    analyzeResume, finishInterview, generateQuestion, getInterviewReport,
    getMyInterviews, getMyProgress, startQuestion, submitAnswer,
} from "../controllers/interview.controller.js"

const interviewRouter = express.Router()

interviewRouter.use(isAuth)
interviewRouter.post("/resume", upload.single("resume"), analyzeResume)
interviewRouter.post("/generate-questions", generateQuestion)
interviewRouter.post("/start-question", startQuestion)
interviewRouter.post("/submit-answer", submitAnswer)
interviewRouter.post("/finish", finishInterview)
interviewRouter.get("/get-interview", getMyInterviews)
interviewRouter.get("/progress", getMyProgress)
interviewRouter.get("/report/:id", getInterviewReport)

export default interviewRouter
