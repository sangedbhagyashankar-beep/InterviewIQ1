import User from "../models/user.model.js"
import { CLAIM_INTERVAL_MS, DAILY_CREDITS } from "../constants/credits.js"
import HttpError from "../utils/httpError.js"

export const claimCredits = async (req, res) => {
    // Check and add in one step, so two requests cannot claim twice.
    const user = await User.findOneAndUpdate(
        {
            _id: req.userId,
            // null also matches accounts that have never claimed.
            $or: [{ lastClaimAt: null }, { lastClaimAt: { $lte: new Date(Date.now() - CLAIM_INTERVAL_MS) } }],
        },
        { $inc: { credits: DAILY_CREDITS }, $set: { lastClaimAt: new Date() } },
        { returnDocument: "after" },
    )
    if (user) return res.json({ message: `${DAILY_CREDITS} free credits added`, user })

    const current = await User.findById(req.userId)
    if (!current) throw new HttpError(404, "User not found")
    const hours = Math.max(1, Math.ceil((current.lastClaimAt.getTime() + CLAIM_INTERVAL_MS - Date.now()) / 3_600_000))
    throw new HttpError(429, `Already claimed. Try again in about ${hours} hour${hours === 1 ? "" : "s"}.`)
}
