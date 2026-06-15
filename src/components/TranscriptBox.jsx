import { useState } from 'react'

export default function TranscriptBox({ transcript }) {
  const [open, setOpen] = useState(false)

  if (!transcript) return null

  return (
    <div className="mt-3 rounded-lg border border-[#334155] bg-[#0F172A] overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2 text-xs text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
      >
        <span>Your answer (tap to expand)</span>
        <span className="transition-transform" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▾
        </span>
      </button>
      {open && (
        <div className="px-4 pb-3">
          <p className="text-sm text-[#94A3B8] italic leading-relaxed">"{transcript}"</p>
        </div>
      )}
    </div>
  )
}
