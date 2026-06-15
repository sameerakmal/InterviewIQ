import { useState, useRef, useCallback } from 'react'

export function useMediaRecorder() {
  const [recording, setRecording] = useState(false)
  const [blob, setBlob] = useState(null)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(null)

  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const startTimeRef = useRef(0)

  const start = useCallback(async () => {
    setError(null)
    setBlob(null)
    setDuration(0)
    chunksRef.current = []

    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setError('Microphone access denied.')
      } else {
        setError(`Microphone error: ${err.message}`)
      }
      return
    }

    const mediaRecorder = new MediaRecorder(stream)
    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
      setBlob(audioBlob)
      stream.getTracks().forEach((t) => t.stop())
    }

    startTimeRef.current = Date.now()
    mediaRecorder.start(250)
    setRecording(true)

    timerRef.current = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
  }, [])

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setRecording(false)
  }, [])

  return { recording, blob, duration, start, stop, error }
}
