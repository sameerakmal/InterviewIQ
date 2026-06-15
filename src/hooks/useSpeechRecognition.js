import { useState, useRef, useCallback } from 'react'

const MAX_RETRIES = 2

export function useSpeechRecognition() {
  const [supported] = useState(
    () => !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  )
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState(null)

  const recognitionRef = useRef(null)
  const finalRef = useRef('')
  const activeRef = useRef(false)
  const retriesRef = useRef(0)
  const gotResultRef = useRef(false) // reset retry counter when speech is heard

  const createAndStart = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    recognition.onstart = () => {
      console.log('[SpeechRecognition] Started listening')
    }

    recognition.onresult = (event) => {
      // Got speech — reset the retry counter
      retriesRef.current = 0
      gotResultRef.current = true

      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalRef.current += result[0].transcript + ' '
          console.log('[SpeechRecognition] Final segment:', result[0].transcript)
        } else {
          interim += result[0].transcript
          console.log('[SpeechRecognition] Interim:', result[0].transcript)
        }
      }
      setTranscript(finalRef.current.trim())
      setInterimTranscript(interim)
    }

    recognition.onerror = (event) => {
      console.error('[SpeechRecognition] Error:', event.error)
      if (event.error === 'not-allowed') {
        activeRef.current = false
        setError('Microphone access denied. Please allow mic access in browser settings.')
        setListening(false)
      }
      // network / no-speech: handled in onend via retry counter
    }

    recognition.onend = () => {
      console.log('[SpeechRecognition] Session ended. Accumulated:', finalRef.current.trim() || '(none)')

      if (!activeRef.current) {
        console.log('[SpeechRecognition] Stopped by user. Final transcript:', finalRef.current.trim())
        setListening(false)
        setInterimTranscript('')
        setTranscript(finalRef.current.trim())
        return
      }

      // If we got speech this session, retry freely
      if (gotResultRef.current) {
        gotResultRef.current = false
        retriesRef.current = 0
        console.log('[SpeechRecognition] Restarting after successful session...')
        createAndStart()
        return
      }

      // No speech received this session — count as a failed attempt
      retriesRef.current += 1
      console.log(`[SpeechRecognition] Failed attempt ${retriesRef.current}/${MAX_RETRIES}`)

      if (retriesRef.current < MAX_RETRIES) {
        console.log('[SpeechRecognition] Retrying...')
        createAndStart()
      } else {
        console.error('[SpeechRecognition] Giving up after repeated network errors. Falling back to text input.')
        activeRef.current = false
        setListening(false)
        setInterimTranscript('')
        setError('Speech recognition unavailable (network error). Please type your answer below.')
      }
    }

    recognition.start()
  }, [])

  const start = useCallback(() => {
    if (!supported) return
    finalRef.current = ''
    retriesRef.current = 0
    gotResultRef.current = false
    setTranscript('')
    setInterimTranscript('')
    setError(null)
    activeRef.current = true
    setListening(true)
    console.log('[SpeechRecognition] Initialised — supported:', supported)
    createAndStart()
  }, [supported, createAndStart])

  const stop = useCallback(() => {
    activeRef.current = false
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setListening(false)
  }, [])

  const reset = useCallback(() => {
    activeRef.current = false
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    finalRef.current = ''
    retriesRef.current = 0
    gotResultRef.current = false
    setTranscript('')
    setInterimTranscript('')
    setError(null)
    setListening(false)
  }, [])

  return { supported, listening, transcript, interimTranscript, start, stop, reset, error }
}
