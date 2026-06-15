import { useEffect, useState } from 'react'
import { useInterview } from '../context/InterviewContext'
import { generateQuestions } from '../services/aiService'

const interviewTypes = [
  {
    id: 'HR',
    icon: '🧑‍💼',
    label: 'HR',
    description: 'Behavioural questions on teamwork, leadership, and goals',
  },
  {
    id: 'Technical',
    icon: '💻',
    label: 'Technical',
    description: 'Coding concepts, system design, and problem-solving',
  },
  {
    id: 'Mixed',
    icon: '🔀',
    label: 'Mixed',
    description: 'A blend of HR and Technical rounds',
  },
]

export default function SetupScreen() {
  const { state, dispatch } = useInterview()
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [genError, setGenError] = useState(null)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  const { type, count, role } = state.setup

  function setType(t) {
    dispatch({ type: 'SET_SETUP', payload: { type: t } })
  }

  function setCount(c) {
    dispatch({ type: 'SET_SETUP', payload: { count: c } })
  }

  function setRole(r) {
    dispatch({ type: 'SET_SETUP', payload: { role: r } })
  }

  async function handleBegin() {
    if (!type || loading) return
    setGenError(null)

    if (role.trim()) {
      setLoading(true)
      try {
        const questions = await generateQuestions({ role: role.trim(), type, count })
        if (questions) {
          dispatch({ type: 'BEGIN_INTERVIEW_WITH_QUESTIONS', payload: questions })
          return
        }
      } catch {
        // fall through to static bank
      } finally {
        setLoading(false)
      }
    }

    dispatch({ type: 'BEGIN_INTERVIEW' })
  }

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-6 py-12 screen-enter ${visible ? 'screen-visible' : ''}`}>
      <div className="w-full max-w-xl space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-[#F1F5F9] mb-1">Set up your interview</h2>
          <p className="text-[#94A3B8] text-sm">Choose your format and we'll get you started.</p>
        </div>

        {/* Interview Type */}
        <div>
          <p className="text-sm font-semibold text-[#F1F5F9] mb-3">Interview Type</p>
          <div className="grid grid-cols-1 gap-3">
            {interviewTypes.map((it) => (
              <button
                key={it.id}
                onClick={() => setType(it.id)}
                disabled={loading}
                className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${
                  type === it.id
                    ? 'border-[#38BDF8] bg-sky-950'
                    : 'border-[#334155] bg-[#1E293B] hover:border-[#38BDF8]/50'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="text-2xl">{it.icon}</span>
                <div>
                  <p className="font-semibold text-[#F1F5F9]">{it.label}</p>
                  <p className="text-sm text-[#94A3B8]">{it.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Number of Questions */}
        <div>
          <p className="text-sm font-semibold text-[#F1F5F9] mb-3">Number of Questions</p>
          <div className="flex gap-3">
            {[5, 10].map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                disabled={loading}
                className={`px-6 py-2 rounded-full text-sm font-medium border transition-colors ${
                  count === n
                    ? 'bg-[#38BDF8] text-[#0F172A] border-[#38BDF8]'
                    : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:border-[#38BDF8]/50'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {n} Questions
              </button>
            ))}
          </div>
        </div>

        {/* Target Role */}
        <div>
          <label className="block text-sm font-semibold text-[#F1F5F9] mb-2">
            Your target role{' '}
            <span className="text-[#94A3B8] font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={loading}
            placeholder="e.g. Software Engineer, MBA, Data Analyst"
            className="w-full bg-[#1E293B] border border-[#334155] rounded-lg px-4 py-2.5 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#38BDF8] text-sm disabled:opacity-50"
          />
          {role.trim() && !loading && (
            <p className="text-xs text-[#38BDF8] mt-1.5">
              ✦ Questions will be tailored to <strong>{role}</strong>
            </p>
          )}
        </div>

        {/* Error */}
        {genError && (
          <p className="text-xs text-red-400">{genError}</p>
        )}

        {/* CTA */}
        <button
          onClick={handleBegin}
          disabled={!type || loading}
          className={`w-full py-3 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2 ${
            type && !loading
              ? 'bg-[#38BDF8] text-[#0F172A] hover:bg-sky-300'
              : 'bg-[#1E293B] text-[#475569] cursor-not-allowed opacity-50'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Generating your questions...
            </>
          ) : (
            'Begin Interview →'
          )}
        </button>
      </div>
    </div>
  )
}
