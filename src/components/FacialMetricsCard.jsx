function Ring({ percent, color, size = 80 }) {
  const r = size / 2 - 8
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - percent / 100)
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#334155" strokeWidth="8" />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      <text
        x="50%" y="50%"
        dominantBaseline="middle" textAnchor="middle"
        fill={color} fontSize="13" fontWeight="700"
      >
        {percent}%
      </text>
    </svg>
  )
}

function MetricPill({ label, value, unit = '', color }) {
  return (
    <div className="bg-[#0F172A] rounded-xl p-3 text-center">
      <p className="text-xl font-bold" style={{ color }}>{value}<span className="text-sm font-normal text-[#94A3B8] ml-0.5">{unit}</span></p>
      <p className="text-xs text-[#94A3B8] mt-0.5">{label}</p>
    </div>
  )
}

function scoreColor(score) {
  if (score >= 75) return '#10B981'
  if (score >= 55) return '#38BDF8'
  return '#F59E0B'
}

function eyeContactColor(pct) {
  if (pct >= 70) return '#10B981'
  if (pct >= 50) return '#38BDF8'
  return '#F59E0B'
}

export default function FacialMetricsCard({ metrics }) {
  if (!metrics) return null

  const {
    eyeContactPercent, lookingDownPercent, faceVisiblePercent,
    blinkCount, blinkRate, gazeShifts, smilePercent,
    overallScore, interpretation,
  } = metrics

  const blinkColor = blinkRate >= 8 && blinkRate <= 28 ? '#10B981' : '#F59E0B'
  const gazeColor = gazeShifts < 30 ? '#10B981' : gazeShifts < 50 ? '#38BDF8' : '#F59E0B'
  const eyeColor = eyeContactColor(eyeContactPercent)

  return (
    <div className="space-y-5">
      {/* Top row: eye contact ring + overall score ring */}
      <div className="flex items-center justify-around">
        <div className="flex flex-col items-center gap-1">
          <Ring percent={eyeContactPercent} color={eyeColor} size={88} />
          <p className="text-xs text-[#94A3B8]">Eye Contact</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Ring percent={faceVisiblePercent} color="#38BDF8" size={88} />
          <p className="text-xs text-[#94A3B8]">Face Visible</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Ring percent={smilePercent} color="#10B981" size={88} />
          <p className="text-xs text-[#94A3B8]">Engagement</p>
        </div>
      </div>

      {/* Metric pills */}
      <div className="grid grid-cols-2 gap-3">
        <MetricPill label="Blink Rate" value={blinkRate} unit="/min" color={blinkColor} />
        <MetricPill label="Gaze Shifts" value={gazeShifts} color={gazeColor} />
        <MetricPill label="Looking Down" value={lookingDownPercent} unit="%" color={lookingDownPercent > 20 ? '#F59E0B' : '#10B981'} />
        <MetricPill label="Total Blinks" value={blinkCount} color="#94A3B8" />
      </div>

      {/* Overall body language score bar */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-[#94A3B8] font-medium">Body Language Score</span>
          <span className="text-sm font-bold" style={{ color: scoreColor(overallScore) }}>{overallScore} / 100</span>
        </div>
        <div className="w-full bg-[#334155] rounded-full h-2">
          <div
            className="h-2 rounded-full transition-all duration-700"
            style={{ width: `${overallScore}%`, backgroundColor: scoreColor(overallScore) }}
          />
        </div>
        <p className="text-xs text-[#94A3B8] mt-0.5">Indicative only — not a judgment</p>
      </div>

      {/* Interpretation */}
      {interpretation && (
        <div className="bg-[#0F172A] rounded-xl p-4 border border-[#334155]">
          <p className="text-xs text-[#94A3B8] leading-relaxed">{interpretation}</p>
        </div>
      )}
    </div>
  )
}
