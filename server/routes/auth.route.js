import express from "express"
import { register, login, logOut } from "../controllers/auth.controller.js"
import { authLimiter } from "../middlewares/rateLimit.js"

const authRouter = express.Router()

authRouter.post("/register", authLimiter, register)
authRouter.post("/login", authLimiter, login)
authRouter.get("/logout", logOut)

export default authRouter
