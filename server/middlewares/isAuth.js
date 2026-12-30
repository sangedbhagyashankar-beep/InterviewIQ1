import jwt from "jsonwebtoken"
import HttpError from "../utils/httpError.js"

const isAuth = (req, res, next) => {
    try {
        const { userId } = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
        req.userId = userId
    } catch {
        throw new HttpError(401, "Please sign in to continue")
    }
    next()
}

export default isAuth
