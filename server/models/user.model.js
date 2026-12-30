import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    credits: { type: Number, default: 100, min: 0 },
    lastClaimAt: Date,
}, { timestamps: true })

userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.passwordHash
        return ret
    },
})

export default mongoose.model("User", userSchema)
