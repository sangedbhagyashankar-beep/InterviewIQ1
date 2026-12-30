import multer from "multer"
import HttpError from "../utils/httpError.js"

// The resume is kept in memory only, so nothing is written to disk.
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") return cb(null, true)
        cb(new HttpError(400, "Only PDF files are allowed"))
    },
})
