// detector.js — MediaPipe PoseLandmarker loader + frame runner
import { PoseLandmarker, FilesetResolver, DrawingUtils } from '@mediapipe/tasks-vision'

let poseLandmarker = null
let lastLogTime = 0

export async function initDetector() {
  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  )

  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })

  console.log('[detector] PoseLandmarker ready')
  return poseLandmarker
}

/**
 * Run detection on a single video frame.
 * Returns raw landmarks array (33 points) or null.
 */
export function detectFrame(video, canvas, timestampMs) {
  if (!poseLandmarker || video.readyState < 2) return null

  const results = poseLandmarker.detectForVideo(video, timestampMs)

  // Draw on canvas
  const ctx = canvas.getContext('2d')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  if (results.landmarks && results.landmarks.length > 0) {
    const lm = results.landmarks[0]

    // Draw landmark dots
    const drawUtils = new DrawingUtils(ctx)
    drawUtils.drawLandmarks(lm, {
      color: '#00ff88',
      lineWidth: 2,
      radius: 4,
    })
    drawUtils.drawConnectors(lm, PoseLandmarker.POSE_CONNECTIONS, {
      color: '#00ff8855',
      lineWidth: 1,
    })

    // Log landmark[0] (nose) every second for verification
    const now = performance.now()
    if (now - lastLogTime > 1000) {
      console.log('[detector] landmark[0]:', lm[0])
      lastLogTime = now
    }

    return lm
  }

  return null
}
