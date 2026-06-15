export function parseAnalysis(raw) {
  const cleaned = raw
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim()

  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('AI returned invalid JSON. Please retry.')
  }

  const required = [
    'questionScores', 'communicationMetrics', 'fillerWords',
    'strongestAnswer', 'weakestAnswer', 'strengths', 'improvements',
    'overallScore', 'readinessScore', 'readinessLabel',
  ]

  for (const key of required) {
    if (!(key in parsed)) throw new Error(`Missing field in AI response: ${key}`)
  }

  return parsed
}
