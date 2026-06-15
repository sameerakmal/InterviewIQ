import { scoreToColor } from '../utils/scoreHelpers'

function truncate(text, words = 6) {
  const parts = text.split(' ')
  if (parts.length <= words) return text
  return parts.slice(0, words).join(' ') + '...'
}

export default function QuestionTable({ questionScores, questions }) {
  const highestScore = Math.max(...questionScores.map(q => q.score))
  const lowestScore = Math.min(...questionScores.map(q => q.score))

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[#94A3B8] border-b border-[#334155]">
            <th className="text-left py-2 pr-4 font-medium w-8">#</th>
            <th className="text-left py-2 pr-4 font-medium">Question</th>
            <th className="text-left py-2 pr-4 font-medium w-16">Score</th>
            <th className="text-left py-2 font-medium">Key Strength</th>
          </tr>
        </thead>
        <tbody>
          {questionScores.map((qs) => {
            const isHighest = qs.score === highestScore
            const isLowest = qs.score === lowestScore && !isHighest
            const q = questions[qs.index - 1] || ''
            const color = scoreToColor(qs.score)

            return (
              <tr
                key={qs.index}
                className={`border-b border-[#1E293B] ${isHighest ? 'border-l-4 border-l-emerald-500' : ''} ${isLowest ? 'border-l-4 border-l-amber-500' : ''}`}
              >
                <td className="py-3 pr-4 text-[#94A3B8] font-mono">Q{qs.index}</td>
                <td className="py-3 pr-4 text-[#F1F5F9]">{truncate(q, 6)}</td>
                <td className="py-3 pr-4">
                  <span
                    className="px-2 py-1 rounded-md text-xs font-bold"
                    style={{ backgroundColor: `${color}22`, color }}
                  >
                    {qs.score}
                  </span>
                </td>
                <td className="py-3 text-[#94A3B8] text-xs max-w-xs">
                  {qs.strengthNote ? truncate(qs.strengthNote, 10) : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
