import { scoreToColor, scoreToLabel } from '../utils/scoreHelpers'

export default function GaugeChart({ score }) {
  const color = scoreToColor(score)
  const label = scoreToLabel(score)

  const cx = 100
  const cy = 100
  const r = 80
  const circumference = Math.PI * r
  const strokeDashoffset = circumference * (1 - score / 100)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width="200" height="110" viewBox="0 0 200 110">
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#334155"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className="text-4xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs text-[#94A3B8]">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold" style={{ color }}>{label}</p>
        <p className="text-xs text-[#94A3B8]">Overall Interview Score</p>
      </div>
    </div>
  )
}
