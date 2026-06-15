import { readinessTier } from '../utils/scoreHelpers'
import { useInterview } from '../context/InterviewContext'

export default function ReadinessCard({ score, label }) {
  const { dispatch } = useInterview()
  const { color } = readinessTier(score)

  const r = 54
  const circumference = 2 * Math.PI * r
  const strokeDashoffset = circumference * (1 - score / 100)

  function handleRetake() {
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-36 h-36">
        <svg width="144" height="144" viewBox="0 0 144 144">
          <circle
            cx="72"
            cy="72"
            r={r}
            fill="none"
            stroke="#334155"
            strokeWidth="12"
          />
          <circle
            cx="72"
            cy="72"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 72 72)"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}%</span>
        </div>
      </div>
      <p className="text-sm text-center text-[#94A3B8] max-w-xs">{label}</p>
      <button
        onClick={handleRetake}
        className="mt-2 px-6 py-2 rounded-xl border border-[#334155] text-sm text-[#94A3B8] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-colors"
      >
        Retake Interview
      </button>
    </div>
  )
}
