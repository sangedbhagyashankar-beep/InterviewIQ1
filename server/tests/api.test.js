import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import mongoose from "mongoose"
import request from "supertest"

// Tests use their own database and the offline mode.
process.env.JWT_SECRET = "test-secret"
process.env.GROQ_API_KEY = ""

const { default: app } = await import("../app.js")
const url = process.env.MONGODB_URL_TEST || "mongodb://127.0.0.1:27017/interviewiq_test"

const alice = request.agent(app)
const bob = request.agent(app)
let interviewId

before(async () => {
    await mongoose.connect(url)
    await mongoose.connection.dropDatabase()
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
})
after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
})

test("registers and never returns the password hash", async () => {
    const res = await alice.post("/api/auth/register").send({ name: "Alice", email: "alice@example.com", password: "password123" })
    assert.equal(res.status, 201)
    assert.equal(res.body.credits, 100)
    assert.equal(res.body.passwordHash, undefined)
})

test("rejects bad input and wrong passwords", async () => {
    const weak = await bob.post("/api/auth/register").send({ name: "Bob", email: "bob@example.com", password: "1" })
    assert.equal(weak.status, 400)
    const wrong = await bob.post("/api/auth/login").send({ email: "alice@example.com", password: "wrongpass1" })
    assert.equal(wrong.status, 401)
    const anonymous = await request(app).get("/api/user/current-user")
    assert.equal(anonymous.status, 401)
})

test("runs a full interview", async () => {
    const start = await alice.post("/api/interview/generate-questions").send({ role: "Developer", experience: "Fresher", mode: "Technical" })
    assert.equal(start.status, 201)
    assert.equal(start.body.questions.length, 5)
    assert.equal(start.body.creditsLeft, 50)
    interviewId = start.body.interviewId

    await alice.post("/api/interview/start-question").send({ interviewId, questionIndex: 0 })
    const answer = await alice.post("/api/interview/submit-answer")
        .send({ interviewId, questionIndex: 0, answer: "First I built an API because the team needed it", timeTaken: 10 })
    assert.equal(answer.status, 200)

    const done = await alice.post("/api/interview/finish").send({ interviewId })
    assert.equal(done.status, 200)
    assert.ok(done.body.finalScore > 0)
})

test("blocks another user from reading or changing an interview", async () => {
    await bob.post("/api/auth/register").send({ name: "Bob", email: "bob@example.com", password: "password123" })
    assert.equal((await bob.get(`/api/interview/report/${interviewId}`)).status, 404)
    assert.equal((await bob.post("/api/interview/finish").send({ interviewId })).status, 404)
})

test("stops when credits run out", async () => {
    const body = { role: "Developer", experience: "Fresher", mode: "HR" }
    assert.equal((await alice.post("/api/interview/generate-questions").send(body)).status, 201)
    assert.equal((await alice.post("/api/interview/generate-questions").send(body)).status, 402)
})

test("gives free credits once a day, even for simultaneous requests", async () => {
    assert.equal((await request(app).post("/api/credits/claim")).status, 401)
    const results = await Promise.all([alice.post("/api/credits/claim"), alice.post("/api/credits/claim")])
    assert.deepEqual(results.map((res) => res.status).sort(), [200, 429])
    assert.equal(results.find((res) => res.status === 200).body.user.credits, 150)
})

test("allows another claim after 24 hours and ignores amounts from the browser", async () => {
    await mongoose.model("User").updateOne({ email: "alice@example.com" }, { $set: { lastClaimAt: new Date(Date.now() - 25 * 60 * 60 * 1000) } })
    const res = await alice.post("/api/credits/claim").send({ credits: 999999 })
    assert.equal(res.body.user.credits, 300)
})

test("rejects non-PDF uploads and unknown routes", async () => {
    const upload = await alice.post("/api/interview/resume").attach("resume", Buffer.from("hello"), { filename: "a.txt", contentType: "text/plain" })
    assert.equal(upload.status, 400)
    assert.equal((await alice.get("/api/nope")).status, 404)
})

const newInterview = async (agent, email) => {
    await agent.post("/api/auth/register").send({ name: "Tester", email, password: "password123" })
    const res = await agent.post("/api/interview/generate-questions").send({ role: "Developer", experience: "Fresher", mode: "HR" })
    return res.body.interviewId
}
const ANSWER = "First I planned the work because the deadline was close, then the result was good"

test("refuses an answer for a question that was never started", async () => {
    const carol = request.agent(app)
    const id = await newInterview(carol, "carol@example.com")
    const res = await carol.post("/api/interview/submit-answer").send({ interviewId: id, questionIndex: 0, answer: ANSWER })
    assert.equal(res.status, 409)
})

test("enforces the time limit with the server clock", async () => {
    const dan = request.agent(app)
    const id = await newInterview(dan, "dan@example.com")
    const started = await dan.post("/api/interview/start-question").send({ interviewId: id, questionIndex: 0 })
    assert.equal(started.body.timeLeft, 60)
    await mongoose.model("Interview").updateOne({ _id: id }, { $set: { "questions.0.askedAt": new Date(Date.now() - 120_000) } })

    const late = await dan.post("/api/interview/submit-answer").send({ interviewId: id, questionIndex: 0, answer: ANSWER, timeTaken: 1 })
    assert.match(late.body.feedback, /Time limit exceeded/)
})

test("does not let a submitted answer be replaced", async () => {
    const erin = request.agent(app)
    const id = await newInterview(erin, "erin@example.com")
    const body = { interviewId: id, questionIndex: 0 }
    await erin.post("/api/interview/start-question").send(body)
    await erin.post("/api/interview/submit-answer").send({ ...body, answer: "" })
    const again = await erin.post("/api/interview/submit-answer").send({ ...body, answer: ANSWER })
    assert.equal(again.body.feedback, "You did not submit an answer.")
})

test("summarises progress from the user's own completed interviews only", async () => {
    const res = await alice.get("/api/interview/progress")
    assert.equal(res.status, 200)
    assert.equal(res.body.completed, 1)
    assert.ok(res.body.focus.tip)
    assert.equal((await bob.get("/api/interview/progress")).body.completed, 0)
})

test("reports health and sends security headers", async () => {
    const res = await request(app).get("/api/health")
    assert.equal(res.status, 200)
    assert.equal(res.headers["x-content-type-options"], "nosniff")
})

test("limits repeated failed sign-ins", async () => {
    let status
    for (let attempt = 0; attempt < 25; attempt++) {
        status = (await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: "wrongpass1" })).status
    }
    assert.equal(status, 429)
})
