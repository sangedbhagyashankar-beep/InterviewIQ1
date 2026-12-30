// Rule-based fallback used when no AI key is set or the free model is unavailable.
const SKILLS = ["React", "Node.js", "Express", "MongoDB", "JavaScript", "TypeScript", "Java", "Python", "SQL", "Git", "Docker", "AWS", "HTML", "CSS"]

const QUESTIONS = {
    Technical: [
        "Can you introduce one project you built and explain what your own contribution to it was?",
        "Which tools do you use most as a {role}, and why do you prefer them for daily work?",
        "Tell me about a difficult bug you faced and explain the steps you took to fix it.",
        "How would you design and validate a simple REST API for managing users in an application?",
        "If your application became very slow in production, how would you find and fix the cause?",
    ],
    HR: [
        "Can you introduce yourself and tell me what interests you about working as a {role}?",
        "What would you say is your biggest strength, and where have you used it recently?",
        "Tell me about a time you disagreed with a teammate and how you handled the situation.",
        "Describe a deadline you were close to missing and explain what you did about it.",
        "Where do you want to grow in the next three years, and how will you get there?",
    ],
}

export const offlineResume = (text) => ({
    role: "",
    experience: "",
    projects: [],
    skills: SKILLS.filter((skill) => {
        const escaped = skill.replace(".", "\\.")
        return new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, "i").test(text)
    }),
})

export const offlineQuestions = (role, mode) => QUESTIONS[mode].map((q) => q.replace("{role}", role))

// Scores only length and structure. It cannot judge whether an answer is correct.
export const offlineEvaluation = (answer) => {
    const words = answer.trim().split(/\s+/).length
    const connectors = (answer.match(/\b(because|so|for example|first|then|finally|result)\b/gi) || []).length
    const score = Math.min(10, Math.round(words / 12) + Math.min(3, connectors))
    return {
        confidence: score,
        communication: score,
        correctness: score,
        finalScore: score,
        feedback: "Offline estimate based on length and structure, not on correctness.",
    }
}
