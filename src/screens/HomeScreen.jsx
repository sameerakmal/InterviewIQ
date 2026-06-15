import { useEffect, useState } from 'react'
import { useInterview } from '../context/InterviewContext'

export default function HomeScreen() {
  const { dispatch } = useInterview()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  function handleStart() {
    dispatch({ type: 'SET_SCREEN', payload: 'setup' })
  }

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-6 screen-enter ${visible ? 'screen-visible' : ''}`}>
      <div className="flex flex-col items-center text-center max-w-lg gap-6">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="32" fill="#0F172A" />
          <rect x="24" y="14" width="16" height="26" rx="8" fill="#38BDF8" />
          <path d="M16 34c0 8.837 7.163 16 16 16s16-7.163 16-16" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="32" y1="50" x2="32" y2="56" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="24" y1="56" x2="40" y2="56" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <div>
          <h1 className="text-5xl font-bold text-[#F1F5F9] tracking-tight mb-2">InterviewIQ</h1>
          <p className="text-lg text-[#94A3B8]">Your AI-powered mock interview coach</p>
        </div>

        <p className="text-[#94A3B8] leading-relaxed">
          Answer questions out loud, just like a real interview. When you're done, get a detailed
          breakdown of your communication, grammar, confidence, and more.
        </p>

        <button
          onClick={handleStart}
          className="px-8 py-3 bg-[#38BDF8] text-[#0F172A] font-semibold rounded-xl hover:bg-sky-300 transition-colors text-base"
        >
          Start Interview →
        </button>

        <p className="text-xs text-[#94A3B8]">
          Works best in Chrome or Edge · Microphone access required
        </p>
      </div>
    </div>
  )
}
