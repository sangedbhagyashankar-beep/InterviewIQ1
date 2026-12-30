import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { claimCredits } from "../controllers/credits.controller.js"

const creditsRouter = express.Router()

creditsRouter.post("/claim", isAuth, claimCredits)

export default creditsRouter
