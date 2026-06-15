import { parseAnalysis } from '../utils/parseAnalysis'

const API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODEL = 'google/gemini-2.5-flash'

export async function generateQuestions({ role, type, count }) {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!apiKey || apiKey === 'your_key_here') return null

  const typeGuide = {
    HR: 'behavioural questions about teamwork, leadership, goals, and soft skills',
    Technical: 'technical questions about tools, systems, problem-solving, and domain knowledge',
    Mixed: 'a blend of behavioural and technical questions',
  }[type] || 'relevant interview questions'

  const prompt = `Generate exactly ${count} interview questions for a "${type}" interview targeting the role of "${role}".

Requirements:
- Every question must be directly relevant to the "${role}" role — reference the domain, tools, responsibilities, or skills specific to that role
- Type focus: ${typeGuide}
- Questions should sound like what a real hiring manager would ask for "${role}"
- Do not use generic filler questions that could apply to any job

Return ONLY a valid JSON array of ${count} strings. No markdown, no explanation, no code fences:
["question 1", "question 2", ...]`

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'InterviewIQ',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) return null

  try {
    const data = await response.json()
    const raw = data.choices[0].message.content
    const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim()
    const questions = JSON.parse(cleaned)
    if (!Array.isArray(questions) || questions.length === 0) return null
    return questions.slice(0, count)
  } catch {
    return null
  }
}

export async function analyseInterview({ role, type, questions, transcripts }) {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error('OpenRouter API key not set. Add VITE_OPENROUTER_API_KEY to your .env file and restart the dev server.')
  }

  const prompt = buildPrompt({ role, type, questions, transcripts })

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'InterviewIQ',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    let detail = ''
    try {
      const errBody = await response.json()
      detail = errBody?.error?.message || errBody?.message || ''
    } catch {
      // ignore parse failure
    }
    throw new Error(`API error ${response.status}${detail ? ': ' + detail : ' — ' + response.statusText}`)
  }

  const data = await response.json()
  const raw = data.choices[0].message.content
  return parseAnalysis(raw)
}

function buildPrompt({ role, type, questions, transcripts }) {
  return `
You are an expert interview coach evaluating a mock interview.

Candidate role: "${role || 'a professional role'}"
Interview type: "${type}"

Questions and transcribed answers:

${questions.map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${transcripts[i] || '(no answer provided)'}`).join('\n\n')}

Return ONLY a valid JSON object with this exact structure. No markdown, no explanation, no code fences:

{
  "questionScores": [
    {
      "index": 1,
      "score": 78,
      "strengthNote": "specific strength of this answer referencing what was said",
      "improvementNote": "specific actionable improvement referencing what was said"
    }
  ],
  "communicationMetrics": {
    "confidence": { "score": 7.8, "note": "one-line interpretation" },
    "clarity":    { "score": 8.1, "note": "one-line interpretation" },
    "grammar":    { "score": 7.5, "note": "one-line interpretation" },
    "professionalism": { "score": 8.3, "note": "one-line interpretation" }
  },
  "fillerWords": {
    "totalWords": 620,
    "you_know": 4,
    "i_mean": 3,
    "like": 7,
    "actually": 5,
    "basically": 2,
    "right": 3,
    "so": 6,
    "interpretation": "Your filler rate of X% is [assessment]. Aim for under 3%."
  },
  "strongestAnswer": {
    "index": 3,
    "reason": "specific reason referencing what they actually said"
  },
  "weakestAnswer": {
    "index": 1,
    "reason": "specific reason referencing what they actually said"
  },
  "strengths": [
    "specific strength drawn from actual answers",
    "specific strength drawn from actual answers",
    "specific strength drawn from actual answers"
  ],
  "improvements": [
    "specific actionable improvement with advice",
    "specific actionable improvement with advice",
    "specific actionable improvement with advice"
  ],
  "overallScore": 81,
  "readinessScore": 78,
  "readinessLabel": "Nearly there. A few more practice sessions will make a difference."
}

Scoring rules:
- Score on content quality, relevance, structure, and communication — NOT on answer length
- A concise well-structured answer can outscore a long rambling one
- Grammar: assess from transcript text directly
- Filler words: count literal occurrences of "you know", "I mean", "like" (used as filler, not comparison), "actually", "basically", "right" (used as filler), "so" (used as sentence-starter filler) in the transcripts. Note: speech-to-text removes "um"/"uh" automatically, so do not count those.
- All notes, strengths, improvements must reference what the candidate ACTUALLY said
- readinessLabel must be one of exactly these four strings based on readinessScore:
  - 85 and above: "Interview-ready. Apply with confidence."
  - 70 to 84: "Nearly there. A few more practice sessions will make a difference."
  - 55 to 69: "Good foundation. Focus on the improvement areas above."
  - below 55: "Keep practising. Consistency beats perfection."
- Return only the raw JSON object
`
}
