export default function FillerChart({ fillerWords }) {
  const {
    totalWords,
    you_know, i_mean, like, actually, basically, right, so,
    interpretation,
  } = fillerWords

  const counts = {
    'you know': you_know || 0,
    'I mean':   i_mean   || 0,
    'like':     like     || 0,
    'actually': actually || 0,
    'basically':basically || 0,
    'right':    right    || 0,
    'so':       so       || 0,
  }

  const totalFillers = Object.values(counts).reduce((a, b) => a + b, 0)
  const fillerRate = totalWords > 0 ? ((totalFillers / totalWords) * 100).toFixed(1) : '0.0'

  const items = [
    { label: 'you know',  count: counts['you know'],  color: '#EF4444' },
    { label: 'I mean',    count: counts['I mean'],    color: '#EF4444' },
    { label: 'like',      count: counts['like'],      color: '#F59E0B' },
    { label: 'actually',  count: counts['actually'],  color: '#F59E0B' },
    { label: 'basically', count: counts['basically'], color: '#EAB308' },
    { label: 'right',     count: counts['right'],     color: '#38BDF8' },
    { label: 'so',        count: counts['so'],        color: '#38BDF8' },
  ]

  const maxCount = Math.max(...items.map(i => i.count), 1)

  return (
    <div>
      <div className="flex flex-wrap gap-4 text-sm text-[#94A3B8] mb-4">
        <span>Total words: <strong className="text-[#F1F5F9]">{totalWords}</strong></span>
        <span>Fillers: <strong className="text-[#F1F5F9]">{totalFillers}</strong></span>
        <span>Rate: <strong className="text-[#F1F5F9]">{fillerRate}%</strong></span>
      </div>
      <div className="space-y-3">
        {items.map(({ label, count, color }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-20 text-xs text-[#94A3B8] text-right font-mono shrink-0">{label}</span>
            <div className="flex-1 bg-[#334155] rounded-full h-3">
              <div
                className="h-3 rounded-full transition-all duration-700"
                style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: color }}
              />
            </div>
            <span className="w-6 text-sm font-semibold text-right shrink-0" style={{ color }}>{count}</span>
          </div>
        ))}
      </div>
      {interpretation && (
        <p className="text-sm text-[#94A3B8] italic mt-4">{interpretation}</p>
      )}
    </div>
  )
}
