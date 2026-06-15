import { metricToColor } from '../utils/scoreHelpers'

export default function MetricBar({ label, score, note }) {
  const color = metricToColor(score)
  const pct = (score / 10) * 100

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-[#F1F5F9]">{label}</span>
        <span className="text-sm font-semibold" style={{ color }}>
          {score.toFixed(1)} / 10
        </span>
      </div>
      <div className="w-full bg-[#334155] rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {note && (
        <p className="text-xs text-[#94A3B8] mt-1 italic">{note}</p>
      )}
    </div>
  )
}
