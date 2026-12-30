// Turns a user's completed interviews into a short "what to practise next" summary.
const SKILLS = {
    confidence: "State your answer first, then support it. Avoid hedging words.",
    communication: "Use a clear order: situation, action, result. Keep sentences short.",
    correctness: "Revise the core topics for your role and add one concrete example.",
}

const mean = (values) =>
    values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)) : 0

// Expects interviews ordered oldest first.
export const summariseProgress = (interviews) => {
    const questions = interviews.flatMap((interview) => interview.questions)
    const skills = Object.fromEntries(
        Object.keys(SKILLS).map((skill) => [skill, mean(questions.map((q) => q[skill] || 0))]),
    )
    const weakest = questions.length
        ? Object.keys(SKILLS).reduce((low, skill) => (skills[skill] < skills[low] ? skill : low))
        : null
    // With equal scores there is no weakest skill, so give general advice instead of picking one.
    const tied = new Set(Object.values(skills)).size === 1
    const scores = interviews.map((interview) => interview.finalScore)

    return {
        completed: interviews.length,
        averageScore: mean(scores),
        bestScore: scores.length ? Math.max(...scores) : 0,
        change: scores.length > 1 ? Number((scores.at(-1) - scores.at(-2)).toFixed(1)) : null,
        skills,
        focus: !weakest ? null : tied
            ? { skill: null, tip: "Your three skills are level. Add more detail and one concrete example to each answer." }
            : { skill: weakest, tip: SKILLS[weakest] },
        trend: interviews.slice(-10).map(({ createdAt, finalScore, role }) => ({ createdAt, finalScore, role })),
    }
}
