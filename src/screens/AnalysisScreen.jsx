import { useEffect, useState } from 'react'
import { useInterview } from '../context/InterviewContext'
import { analyseInterview } from '../services/aiService'
import ProgressBar from '../components/ProgressBar'

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default function AnalysisScreen() {
  const { state, dispatch } = useInterview()
  const [visible, setVisible] = useState(false)
  const [retryTrigger, setRetryTrigger] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function runAnalysis() {
      dispatch({ type: 'SET_ERROR', payload: null })
      dispatch({ type: 'SET_ANALYSIS_STEP', payload: 1 })
      await delay(800)
      if (cancelled) return

      dispatch({ type: 'SET_ANALYSIS_STEP', payload: 2 })
      await delay(800)
      if (cancelled) return

      dispatch({ type: 'SET_ANALYSIS_STEP', payload: 3 })

      try {
        const results = await analyseInterview({
          role: state.setup.role,
          type: state.setup.type,
          questions: state.questions,
          transcripts: state.answers.map((a) => a.transcript),
        })
        if (cancelled) return

        dispatch({ type: 'SET_ANALYSIS_STEP', payload: 4 })
        await delay(600)
        if (cancelled) return

        dispatch({ type: 'SET_RESULTS', payload: results })
        dispatch({ type: 'SET_SCREEN', payload: 'dashboard' })
      } catch (err) {
        if (!cancelled) {
          dispatch({ type: 'SET_ERROR', payload: err.message })
        }
      }
    }

    runAnalysis()
    return () => { cancelled = true }
  }, [retryTrigger])

  const step = state.analysisStep
  const error = state.error

  const steps = [
    { label: 'Transcribing audio', step: 1 },
    { label: 'Reading your answers', step: 2 },
    { label: 'Scoring each response', step: 3 },
    { label: 'Writing your report', step: 4 },
  ]

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-6 screen-enter ${visible ? 'screen-visible' : ''}`}>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-[#F1F5F9]">Analysing your responses...</h2>
          <p className="text-[#94A3B8] text-sm">Hang tight — reading through your answers</p>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6">
          {steps.map(({ label, step: s }) => (
            <ProgressBar
              key={s}
              label={label}
              active={step === s}
              complete={step > s}
            />
          ))}
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 space-y-3">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => {
                dispatch({ type: 'SET_ANALYSIS_STEP', payload: 0 })
                setRetryTrigger((n) => n + 1)
              }}
              className="px-4 py-2 rounded-lg bg-[#EF4444] text-white text-sm font-semibold hover:bg-red-400 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
