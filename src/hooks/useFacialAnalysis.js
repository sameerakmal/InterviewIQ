import { useState, useRef, useCallback } from 'react'

// WASM loaded from CDN to avoid Vite bundling issues with binary files.
// Version must match the installed npm package.
const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

let landmarkerPromise = null

async function getLandmarker() {
  if (landmarkerPromise) return landmarkerPromise
  landmarkerPromise = (async () => {
    const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
    const vision = await FilesetResolver.forVisionTasks(WASM_URL)
    return FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
      outputFaceBlendshapes: true,
      runningMode: 'VIDEO',
      numFaces: 1,
    })
  })().catch((err) => {
    landmarkerPromise = null
    throw err
  })
  return landmarkerPromise
}

// Call this early (e.g. SetupScreen) so the model is warm before interview starts.
export function preloadFaceLandmarker() {
  getLandmarker().catch(() => {})
}

function getBlend(categories, name) {
  return categories.find((c) => c.categoryName === name)?.score ?? 0
}

function emptyMetricsAcc() {
  return {
    frames: 0,
    eyeContactFrames: 0,
    lookDownFrames: 0,
    faceAbsentFrames: 0,
    blinkCount: 0,
    blinkActive: false,
    gazeShiftCount: 0,
    prevGazeH: 0,
    prevGazeV: 0,
    smileFrames: 0,
    startTime: 0,
  }
}

export function useFacialAnalysis() {
  const [modelLoading, setModelLoading] = useState(false)
  const [tracking, setTracking] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const landmarkerRef = useRef(null)
  const rafRef = useRef(null)
  const activeRef = useRef(false)
  const accRef = useRef(emptyMetricsAcc())

  const processFrame = useCallback(() => {
    const video = videoRef.current
    const lm = landmarkerRef.current
    if (!activeRef.current || !video || !lm) return

    if (video.readyState >= 2) {
      const result = lm.detectForVideo(video, performance.now())
      const acc = accRef.current
      acc.frames++

      if (!result.faceLandmarks?.length) {
        acc.faceAbsentFrames++
      } else {
        const cats = result.faceBlendshapes?.[0]?.categories ?? []

        const blinkL = getBlend(cats, 'eyeBlinkLeft')
        const blinkR = getBlend(cats, 'eyeBlinkRight')
        const lookOutL = getBlend(cats, 'eyeLookOutLeft')
        const lookOutR = getBlend(cats, 'eyeLookOutRight')
        const lookInL = getBlend(cats, 'eyeLookInLeft')
        const lookInR = getBlend(cats, 'eyeLookInRight')
        const lookDownL = getBlend(cats, 'eyeLookDownLeft')
        const lookDownR = getBlend(cats, 'eyeLookDownRight')
        const lookUpL = getBlend(cats, 'eyeLookUpLeft')
        const lookUpR = getBlend(cats, 'eyeLookUpRight')
        const smileL = getBlend(cats, 'mouthSmileLeft')
        const smileR = getBlend(cats, 'mouthSmileRight')

        // Eye contact: gaze not shifted significantly in any direction
        const gazeH = Math.max(lookOutL, lookOutR, lookInL, lookInR)
        const gazeV = Math.max(lookDownL, lookDownR, lookUpL, lookUpR)
        const lookingAtCamera = gazeH < 0.35 && gazeV < 0.3
        if (lookingAtCamera) acc.eyeContactFrames++

        // Looking down (at notes / phone)
        const lookDown = (lookDownL + lookDownR) / 2
        if (lookDown > 0.35) acc.lookDownFrames++

        // Blink: both eyes closed simultaneously
        const isBlink = blinkL > 0.65 && blinkR > 0.65
        if (isBlink && !acc.blinkActive) {
          acc.blinkCount++
          acc.blinkActive = true
        }
        if (!isBlink) acc.blinkActive = false

        // Gaze shift: direction changes significantly between frames
        const curGazeH = lookOutL - lookOutR
        const curGazeV = lookUpL - lookDownL
        const shift = Math.sqrt(
          (curGazeH - acc.prevGazeH) ** 2 + (curGazeV - acc.prevGazeV) ** 2
        )
        if (shift > 0.45 && acc.frames > 3) acc.gazeShiftCount++
        acc.prevGazeH = curGazeH
        acc.prevGazeV = curGazeV

        // Smile / engagement
        if ((smileL + smileR) / 2 > 0.3) acc.smileFrames++
      }
    }

    // ~15 fps to keep CPU load low
    rafRef.current = setTimeout(() => requestAnimationFrame(processFrame), 66)
  }, [])

  const startCamera = useCallback(async () => {
    setCameraError(null)
    setModelLoading(true)

    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
    } catch {
      setCameraError('Camera access denied.')
      setModelLoading(false)
      return
    }

    streamRef.current = stream
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      await videoRef.current.play().catch(() => {})
    }

    let lm
    try {
      lm = await getLandmarker()
    } catch {
      setCameraError('Could not load face tracking model.')
      setModelLoading(false)
      stream.getTracks().forEach((t) => t.stop())
      return
    }

    landmarkerRef.current = lm
    accRef.current = { ...emptyMetricsAcc(), startTime: performance.now() }
    activeRef.current = true
    setModelLoading(false)
    setTracking(true)
    requestAnimationFrame(processFrame)
  }, [processFrame])

  const stopCamera = useCallback(() => {
    activeRef.current = false
    if (rafRef.current) {
      clearTimeout(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setTracking(false)
  }, [])

  const getMetrics = useCallback(() => {
    const acc = accRef.current
    const total = Math.max(acc.frames, 1)
    const durationSec = (performance.now() - acc.startTime) / 1000
    const durationMin = Math.max(durationSec / 60, 0.05)

    const eyeContactPercent = Math.round((acc.eyeContactFrames / total) * 100)
    const lookingDownPercent = Math.round((acc.lookDownFrames / total) * 100)
    const faceVisiblePercent = Math.round(((total - acc.faceAbsentFrames) / total) * 100)
    const blinkRate = Math.round(acc.blinkCount / durationMin)
    const gazeShifts = acc.gazeShiftCount
    const smilePercent = Math.round((acc.smileFrames / total) * 100)

    // Body language score (indicators, not judgments)
    let score = 50
    if (eyeContactPercent >= 70) score += 20
    else if (eyeContactPercent >= 50) score += 10
    if (faceVisiblePercent >= 90) score += 10
    if (blinkRate >= 8 && blinkRate <= 28) score += 10   // normal blink range
    if (lookingDownPercent < 15) score += 5
    if (gazeShifts < 30) score += 5
    score = Math.min(score, 100)

    const interp = buildInterpretation({ eyeContactPercent, lookingDownPercent, blinkRate, gazeShifts })

    return {
      eyeContactPercent,
      lookingDownPercent,
      faceVisiblePercent,
      blinkCount: acc.blinkCount,
      blinkRate,
      gazeShifts,
      smilePercent,
      overallScore: score,
      interpretation: interp,
      durationSec: Math.round(durationSec),
    }
  }, [])

  return { videoRef, modelLoading, tracking, cameraError, startCamera, stopCamera, getMetrics }
}

function buildInterpretation({ eyeContactPercent, lookingDownPercent, blinkRate, gazeShifts }) {
  const notes = []

  if (eyeContactPercent >= 70) {
    notes.push('Strong camera presence — you maintained consistent eye contact.')
  } else if (eyeContactPercent >= 50) {
    notes.push('Moderate eye contact. Try to look directly into the camera more often.')
  } else {
    notes.push('Limited eye contact detected. Positioning your camera at eye level helps.')
  }

  if (lookingDownPercent > 20) {
    notes.push('Frequent downward gaze detected — avoid reading from notes during answers.')
  }

  if (blinkRate < 8) {
    notes.push('Low blink rate — you may appear tense. Relax your eyes consciously.')
  } else if (blinkRate > 30) {
    notes.push('High blink rate detected — may indicate nervousness or eye strain.')
  }

  if (gazeShifts > 40) {
    notes.push('Frequent gaze shifts noticed — try to stay focused and avoid looking around.')
  }

  return notes.join(' ')
}
