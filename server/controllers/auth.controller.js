import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/user.model.js"
import HttpError from "../utils/httpError.js"

// Read when needed so COOKIE_SECURE can be set for plain-HTTP local production runs.
const cookieOptions = () => ({
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === "true"
        : process.env.NODE_ENV === "production",
})

const sendSession = (res, user, status) => {
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.cookie("token", token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 })
    return res.status(status).json(user)
}

const readCredentials = (body = {}) => {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const password = typeof body.password === "string" ? body.password : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email")
    if (password.length < 8 || password.length > 72) throw new HttpError(400, "Password must be 8 to 72 characters")
    return { email, password }
}

export const register = async (req, res) => {
    const { email, password } = readCredentials(req.body)
    const name = typeof req.body.name === "string" ? req.body.name.trim() : ""
    if (!name) throw new HttpError(400, "Name is required")
    if (await User.exists({ email })) throw new HttpError(409, "An account with this email already exists")

    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) })
    return sendSession(res, user, 201)
}

export const login = async (req, res) => {
    const { email, password } = readCredentials(req.body)
    const user = await User.findOne({ email }).select("+passwordHash")
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new HttpError(401, "Wrong email or password")
    }
    return sendSession(res, user, 200)
}

export const logOut = (req, res) => {
    res.clearCookie("token", cookieOptions())
    return res.json({ message: "Logged out" })
}
