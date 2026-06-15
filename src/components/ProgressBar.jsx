export default function ProgressBar({ label, active, complete }) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <span className={`text-sm font-medium ${complete ? 'text-[#10B981]' : active ? 'text-[#F1F5F9]' : 'text-[#94A3B8]'}`}>
          {label}
        </span>
        {complete && (
          <span className="text-[#10B981] text-sm font-bold">✓</span>
        )}
      </div>
      <div className="w-full bg-[#334155] rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full transition-all ease-out ${complete ? 'bg-[#10B981]' : active ? 'bg-[#38BDF8]' : 'bg-[#334155]'}`}
          style={{
            width: complete ? '100%' : active ? '100%' : '0%',
            transition: active || complete ? 'width 1s ease-out' : 'none',
          }}
        />
      </div>
    </div>
  )
}
