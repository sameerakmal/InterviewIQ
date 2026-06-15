import { useEffect, useState, useRef } from 'react'
import { useInterview } from '../context/InterviewContext'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useMediaRecorder } from '../hooks/useMediaRecorder'
import { useFacialAnalysis } from '../hooks/useFacialAnalysis'
import Waveform from '../components/Waveform'
import TranscriptBox from '../components/TranscriptBox'
import CameraPreview from '../components/CameraPreview'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function InterviewScreen() {
  const { state, dispatch } = useInterview()
  const { questions, currentIndex } = state
  const total = questions.length
  const question = questions[currentIndex]

  const [visible, setVisible] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [textFallback, setTextFallback] = useState('')
  const [useFallback, setUseFallback] = useState(false)
  const pendingSave = useRef(false)

  const speech = useSpeechRecognition()
  const media = useMediaRecorder()
  const facial = useFacialAnalysis()

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  // Start camera when screen mounts; runs for the whole interview
  useEffect(() => {
    facial.startCamera()
    return () => facial.stopCamera()
  }, [])

  // Reset per question
  useEffect(() => {
    setAnswered(false)
    setTextFallback('')
    pendingSave.current = false
    speech.reset()
  }, [currentIndex])

  // Detect mic denial — switch to fallback
  useEffect(() => {
    if (!speech.supported) { setUseFallback(true); return }
    if (speech.error || media.error) {
      const msg = (speech.error || media.error || '').toLowerCase()
      if (msg.includes('denied') || msg.includes('not-allowed')) setUseFallback(true)
    }
  }, [speech.error, media.error, speech.supported])

  function saveAnswer(transcript, blob, duration) {
    dispatch({
      type: 'SAVE_ANSWER',
      payload: { transcript: transcript || '', blob: blob || null, duration: duration || 0 },
    })
    setAnswered(true)
  }

  // Auto-save once both speech and media have fully stopped
  useEffect(() => {
    if (pendingSave.current && !speech.listening && !media.recording && !answered) {
      pendingSave.current = false
      saveAnswer(speech.transcript, media.blob, media.duration)
    }
  }, [speech.listening, media.recording, speech.transcript, media.blob])

  function handleStartRecording() {
    speech.start()
    media.start()
  }

  function handleStopRecording() {
    pendingSave.current = true
    speech.stop()
    media.stop()
  }

  function handleNext() {
    if (!answered) saveAnswer(useFallback ? textFallback : '', null, 0)

    const isLast = currentIndex === total - 1
    if (isLast) {
      // Save facial metrics before leaving
      if (facial.tracking) {
        facial.stopCamera()
        const metrics = facial.getMetrics()
        dispatch({ type: 'SET_FACIAL_METRICS', payload: metrics })
      }
      dispatch({ type: 'SET_SCREEN', payload: 'analysis' })
    } else {
      dispatch({ type: 'NEXT_QUESTION' })
    }
  }

  const recordingActive = speech.listening || media.recording
  const isLastQuestion = currentIndex === total - 1

  return (
    <div className={`min-h-screen flex flex-col items-center justify-start px-6 py-10 screen-enter ${visible ? 'screen-visible' : ''}`}>
      <div className="w-full max-w-xl space-y-6">
        {/* Header + Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#94A3B8]">Question {currentIndex + 1} of {total}</span>
            <span className="text-xs text-[#94A3B8]">{state.setup.type} Interview</span>
          </div>
          <div className="w-full bg-[#334155] rounded-full h-1.5">
            <div
              className="bg-[#38BDF8] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 space-y-3">
          <span className="inline-block px-3 py-1 text-xs font-bold bg-sky-900 text-[#38BDF8] rounded-full">
            Q{currentIndex + 1}
          </span>
          <p className="text-lg font-medium text-[#F1F5F9] leading-relaxed">{question}</p>
          <p className="text-xs text-[#94A3B8] italic">
            Take a moment to think before you start recording.
          </p>
        </div>

        {/* Error / fallback notice */}
        {useFallback && (
          <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-300">
            Microphone access denied. Please allow mic access in browser settings.
          </div>
        )}

        {/* Recording controls */}
        {!useFallback && !answered && (
          <div className="space-y-3">
            {!recordingActive ? (
              <button
                onClick={handleStartRecording}
                className="w-full py-3 rounded-xl bg-[#38BDF8] text-[#0F172A] font-semibold hover:bg-sky-300 transition-colors"
              >
                ▶ Start Recording
              </button>
            ) : (
              <button
                onClick={handleStopRecording}
                className="w-full py-3 rounded-xl bg-[#EF4444] text-white font-semibold hover:bg-red-400 transition-colors"
              >
                ■ Stop Recording
              </button>
            )}

            {recordingActive && (
              <div className="space-y-3">
                <Waveform />
                <div className="flex items-center gap-2 justify-center">
                  <span className="w-2 h-2 bg-[#EF4444] rounded-full animate-pulse" />
                  <span className="text-xs font-mono text-[#EF4444] font-semibold">REC</span>
                  <span className="text-xs font-mono text-[#94A3B8]">{formatTime(media.duration)}</span>
                </div>
                {speech.interimTranscript && (
                  <p className="text-xs text-[#94A3B8] italic text-center">
                    "{speech.interimTranscript}"
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Text fallback */}
        {useFallback && !answered && (
          <div className="space-y-3">
            <label className="block text-sm text-[#94A3B8]">
              Type your answer below (microphone unavailable)
            </label>
            <textarea
              value={textFallback}
              onChange={(e) => setTextFallback(e.target.value)}
              rows={5}
              className="w-full bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#38BDF8] resize-none"
              placeholder="Type your answer here..."
            />
            {textFallback.trim() && (
              <button
                onClick={() => saveAnswer(textFallback, null, 0)}
                className="w-full py-2.5 rounded-xl border border-[#10B981] text-[#10B981] text-sm font-semibold hover:bg-emerald-900/20 transition-colors"
              >
                Save Answer ✓
              </button>
            )}
          </div>
        )}

        {/* Saved state */}
        {answered && (
          <div className="space-y-3">
            <div className="flex items-center justify-center">
              <span className="px-4 py-1.5 bg-emerald-900/30 border border-emerald-500/40 rounded-full text-sm text-[#10B981] font-semibold">
                Answer saved ✓
              </span>
            </div>
            <TranscriptBox transcript={useFallback ? textFallback : speech.transcript} />
          </div>
        )}

        {/* Next button */}
        <button
          onClick={handleNext}
          disabled={recordingActive}
          className={`w-full py-3 rounded-xl font-semibold text-base transition-all ${
            recordingActive
              ? 'bg-[#1E293B] text-[#475569] cursor-not-allowed opacity-40'
              : 'bg-[#38BDF8] text-[#0F172A] hover:bg-sky-300'
          }`}
        >
          {isLastQuestion ? 'Finish Interview →' : 'Next Question →'}
        </button>
      </div>

      {/* Floating camera preview — only if no camera error */}
      <CameraPreview
        videoRef={facial.videoRef}
        tracking={facial.tracking}
        modelLoading={facial.modelLoading}
        cameraError={facial.cameraError}
      />
    </div>
  )
}
