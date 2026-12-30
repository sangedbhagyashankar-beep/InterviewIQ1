import "dotenv/config"
import app from "./app.js"
import connectDb from "./config/connectDb.js"

const PORT = process.env.PORT || 8000

const start = async () => {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in server/.env")
    await connectDb()
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

start().catch((error) => {
    console.error("Startup failed:", error.message)
    process.exit(1)
})
