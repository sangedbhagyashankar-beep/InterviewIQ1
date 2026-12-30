import axios from "axios"

// Groq hosts open models behind an OpenAI-style API and has a free plan.
// Leave GROQ_API_KEY empty to use only the built-in offline rules.
const GROQ_URL = "https://api.groq.com/openai/v1"

export const hasAi = () => Boolean(process.env.GROQ_API_KEY)

export const askAi = async (messages, { json = false } = {}) => {
    const baseUrl = (process.env.GROQ_URL || GROQ_URL).replace(/\/+$/, "")
    const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b"
    const response = await axios.post(
        `${baseUrl}/chat/completions`,
        {
            model,
            messages,
            // Short reasoning saves free-plan tokens. Only the gpt-oss models take these options.
            ...(model.startsWith("openai/gpt-oss") && { reasoning_effort: "low", include_reasoning: false }),
            ...(json && { response_format: { type: "json_object" } }),
        },
        {
            headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
            timeout: Number(process.env.GROQ_TIMEOUT_MS) || 30000,
        },
    )
    const content = response.data?.choices?.[0]?.message?.content?.trim()
    if (!content) throw new Error("AI returned an empty response")
    return content
}

// Models sometimes wrap JSON in extra text, so keep only the object.
export const parseJson = (text) => JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1))

// Models do not always follow the format, so check what they return.
const asText = (value) => {
    if (typeof value === "string") return value.trim()
    if (typeof value === "number") return String(value)
    if (value && typeof value === "object") return Object.values(value).filter((item) => typeof item === "string").join(" - ")
    return ""
}
const asList = (value) => (Array.isArray(value) ? value.map(asText).filter(Boolean).slice(0, 20) : [])

export const readResume = (reply) => {
    const data = parseJson(reply)
    return {
        role: asText(data.role),
        experience: asText(data.experience),
        projects: asList(data.projects),
        skills: asList(data.skills),
    }
}

export const readQuestions = (reply) => {
    const numbering = /^\s*(?:\d+[.)]|[-*•])\s*/
    const found = reply
        .split("\n")
        .filter((line) => numbering.test(line) || line.trim().endsWith("?"))
        .map((line) => line.replace(numbering, "").replaceAll("**", "").trim())
        .filter((line) => /[?.]$/.test(line))
    if (found.length < 5) throw new Error("Too few questions")
    return found.slice(0, 5)
}

export const readEvaluation = (reply) => {
    const data = parseJson(reply)
    for (const key of ["confidence", "communication", "correctness", "finalScore"]) {
        if (data[key] === null || data[key] === "" || !Number.isFinite(Number(data[key]))) {
            throw new Error(`AI reply has no valid ${key}`)
        }
    }
    return data
}

// Runs the AI version of a task and falls back to the offline version on any failure.
export const withFallback = async (aiTask, offlineTask) => {
    if (!hasAi()) return offlineTask()
    try {
        return await aiTask()
    } catch (error) {
        console.warn("AI unavailable, using offline mode:", error.message)
        return offlineTask()
    }
}
