// An error that carries the HTTP status to send back to the client.
export default class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}
