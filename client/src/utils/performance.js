const BANDS = [
  {
    min: 8,
    verdict: 'Ready for job opportunities.',
    tagline: 'Excellent clarity and structured responses.',
    advice: 'Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.',
  },
  {
    min: 5,
    verdict: 'Needs minor improvement before interviews.',
    tagline: 'Good foundation, refine articulation.',
    advice: 'Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.',
  },
  {
    min: 0,
    verdict: 'Significant improvement required.',
    tagline: 'Work on clarity and confidence.',
    advice: 'Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.',
  },
]

export const getPerformance = (score) => BANDS.find((band) => score >= band.min) ?? BANDS.at(-1)
