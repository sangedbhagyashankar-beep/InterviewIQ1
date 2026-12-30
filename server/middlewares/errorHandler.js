export const notFound = (req, res) => res.status(404).json({ message: "Route not found" })

// Express 5 forwards errors thrown inside async handlers to this function.
export const errorHandler = (error, req, res, next) => {
    let status = error.status || 500
    if (error.name === "ValidationError" || error.name === "CastError" || error.name === "MulterError") status = 400
    if (error.code === 11000) status = 409
    if (status >= 500) console.error(error)

    let message = error.message
    if (status === 500) message = "Something went wrong. Please try again."
    if (error.code === 11000) message = "That record already exists"

    res.status(status).json({ message })
}
