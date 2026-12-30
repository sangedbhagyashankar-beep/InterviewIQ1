import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import helmet from "helmet"
import mongoose from "mongoose"
import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import interviewRouter from "./routes/interview.route.js"
import creditsRouter from "./routes/credits.route.js"
import { notFound, errorHandler } from "./middlewares/errorHandler.js"

const app = express()
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/dist")

// Hosting platforms put one proxy in front of the app; needed for correct client IPs.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1)

// Content-Security-Policy is off; turn it on only after testing the built app with it.
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }))
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }))
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())

app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1
    res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "database unavailable" })
})
app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/credits", creditsRouter)
app.use("/api", notFound)

// In production one server serves both the API and the built React app.
if (process.env.NODE_ENV === "production" && existsSync(clientDist)) {
    app.use(express.static(clientDist))
    app.get("/{*page}", (req, res) => res.sendFile(path.join(clientDist, "index.html")))
}

app.use(notFound)
app.use(errorHandler)

export default app
