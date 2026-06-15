export default function FeedbackCard({ strengths, improvements }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h4 className="text-sm font-semibold text-[#10B981] uppercase tracking-wide mb-3">
          Strengths
        </h4>
        <ul className="space-y-2">
          {strengths.map((s, i) => (
            <li key={i} className="flex gap-2 text-sm text-[#F1F5F9]">
              <span className="text-[#10B981] mt-0.5 flex-shrink-0">✓</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-[#F59E0B] uppercase tracking-wide mb-3">
          Areas for Improvement
        </h4>
        <ul className="space-y-2">
          {improvements.map((imp, i) => (
            <li key={i} className="flex gap-2 text-sm text-[#F1F5F9]">
              <span className="text-[#F59E0B] mt-0.5 flex-shrink-0">→</span>
              <span>{imp}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
