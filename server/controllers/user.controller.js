import User from "../models/user.model.js"
import HttpError from "../utils/httpError.js"

export const getCurrentUser = async (req, res) => {
    const user = await User.findById(req.userId)
    if (!user) throw new HttpError(404, "User not found")
    return res.json(user)
}
