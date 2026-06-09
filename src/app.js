// app.js — main orchestrator

import { setupScreen } from './ui/setupScreen.js'
import { showHUD, hideHUD, updateHUD, showRestScreen, showCompleteScreen } from './ui/workoutScreen.js'
import { initDetector, detectFrame } from './detector.js'
import { startCamera, stopCamera } from './cameraManager.js'
import { calculateAngle, smoothAngle, countRep, extractPoints } from './repCounter.js'
import { EXERCISE_CONFIGS, DEFAULT_TRACKING_CONFIG } from './exercises.js'
import { lockScreen, unlockScreen } from './screenLock.js'
import { speak } from './tts.js'
import { startSession, completeSession } from './db/supabase.js'

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  phase: 'setup',           // 'setup' | 'calibration' | 'workout' | 'rest' | 'complete'
  exercises: [],            // [{ key, label, targetReps }]
  currentExerciseIndex: 0,
  currentRep: 0,
  repState: 'idle',         // 'idle' | 'down' | 'up'
  angleBuffer: [],
  sessionId: null,
  startTime: null,
  calibrationStart: null,
  stream: null,
  rafId: null,
  lastFrameTime: 0,
  timerStart: null,
  lastMotivationTime: null,
}

const video = document.getElementById('video')
const canvas = document.getElementById('canvas')

const MOTIVATION_PHRASES = [
  "One more rep. Don't stop now.",
  "Push through it.",
  "You've got more in you.",
  "Keep moving.",
  "Strong rep.",
  "Good control.",
  "Stay focused.",
  "That was clean.",
  "You're doing great.",
  "Keep the pace up.",
  "Drive through the movement.",
  "Nice form.",
  "Don't quit now.",
  "Control the motion.",
  "Keep your core tight.",
  "That's solid work.",
  "You are stronger than this rep.",
  "Finish the set.",
  "Stay locked in.",
  "You came this far already.",
  "Breathe and push.",
  "Good depth.",
  "Excellent control.",
  "Keep fighting for it.",
  "Another clean rep.",
  "Chest up.",
  "Keep your balance.",
  "Full range. Let's go.",
  "Almost there.",
  "This is your set.",
  "No shortcuts.",
  "Stay disciplined.",
  "You are building strength.",
  "Keep grinding.",
  "That rep counts.",
  "Power through.",
  "Your future self will thank you.",
  "Good tempo.",
  "Push harder.",
  "One rep closer.",
  "You're not done yet.",
  "Lock in and move.",
  "Finish strong.",
  "Strong body. Strong mind.",
  "You control the workout.",
  "Consistency wins.",
  "Stay with it.",
  "You're doing better than you think.",
  "Keep the energy up.",
  "Now earn the next rep."
]

// ── Helpers ────────────────────────────────────────────────────────────────────

function currentExercise() {
  return state.exercises[state.currentExerciseIndex]
}

function nextExercise() {
  return state.exercises[state.currentExerciseIndex + 1] || null
}

function durationSeconds() {
  return Math.floor((Date.now() - state.startTime) / 1000)
}

// ── Frame loop ─────────────────────────────────────────────────────────────────

function frameLoop(timestampMs) {
  if (state.phase !== 'workout' && state.phase !== 'calibration') return

  // Frame stabilization (max ~15fps)
  if (timestampMs - state.lastFrameTime < 66) {
    state.rafId = requestAnimationFrame(frameLoop)
    return
  }
  state.lastFrameTime = timestampMs

  const landmarks = detectFrame(video, canvas, timestampMs)

  if (state.phase === 'calibration') {
    const statusEl = document.getElementById('calibration-status')

    // Check if full body (most of the 33 joints) is visible
    let visibleCount = 0
    if (landmarks) {
      visibleCount = landmarks.filter(l => (l.visibility || 0) > 0.6).length
    }
    const isFullBody = visibleCount > 25 // Require at least 25/33 joints

    const ex = currentExercise()
    const config = EXERCISE_CONFIGS[ex.key]
    let directionMsg = 'Stand straight facing the camera.'
    if (config.notes && config.notes.toLowerCase().includes('side')) {
      directionMsg = 'Stand SIDEWAYS to the camera.'
    }

    if (isFullBody) {
      if (!state.calibrationStart) state.calibrationStart = timestampMs
      const elapsed = timestampMs - state.calibrationStart
      const remaining = Math.max(0, 3 - Math.floor(elapsed / 1000))
      statusEl.innerHTML = `Body detected! Hold still... <span style="color:var(--accent)">${remaining}s</span><br/><br/><b>${directionMsg}</b>`

      if (elapsed > 3000) {
        document.getElementById('calibration-screen').classList.add('hidden')
        state.phase = 'workout'
        speak('Starting workout')

        // Show HUD + lock
        const next = nextExercise()
        let imageSrc = `/images/cards/${ex.key}.png`
        if (ex.key === 'squat' || ex.key === 'pushup') {
          imageSrc = `/images/${ex.key}_up.png`
        }
        updateHUD(ex.label, 0, ex.targetReps, next?.label || null, null, imageSrc)
        showHUD()
        lockScreen()
      }
    } else {
      state.calibrationStart = null
      statusEl.innerHTML = `Please step into the frame.<br/>Full body must be visible. (${visibleCount}/33 joints detected)<br/><br/><b>${directionMsg}</b>`
    }
    state.rafId = requestAnimationFrame(frameLoop)
    return
  }

  if (landmarks) {
    const ex = currentExercise()
    const config = EXERCISE_CONFIGS[ex.key]

    let imageSrc = `/images/cards/${ex.key}.png`
    if (ex.key === 'squat' || ex.key === 'pushup') {
      const pState = state.repState === 'down' ? 'down' : 'up'
      imageSrc = `/images/${ex.key}_${pState}.png`
    }

    // ── TIMER MODE (For broken or static exercises) ──
    const testStatus = JSON.parse(localStorage.getItem('gym_test_status') || '{}')
    const isTimerMode = testStatus[ex.key] === 'broken' || config.category === 'Stretches' || config.category === 'Core'

    if (isTimerMode && ex.targetReps !== 999) {
      if (!state.timerStart) {
        state.timerStart = timestampMs
        speak(`Timer started for ${ex.label}. Let's go!`)
      }
      
      const elapsed = timestampMs - state.timerStart
      const remaining = Math.max(0, 45 - Math.floor(elapsed / 1000))
      
      if (remaining > 0 && remaining % 15 === 0 && state.lastMotivationTime !== remaining) {
        state.lastMotivationTime = remaining
        speak(MOTIVATION_PHRASES[Math.floor(Math.random() * MOTIVATION_PHRASES.length)])
      }
      
      updateHUD(ex.label, remaining, '45s', nextExercise()?.label || null, 'TIMER MODE: Keep moving!', imageSrc)
      
      if (remaining === 0) {
        state.timerStart = null
        onSetComplete()
        return
      }
      
      state.rafId = requestAnimationFrame(frameLoop)
      return
    }

    // For non-angle exercises (like stretches or experimental ones), just check body visibility
    if (config.detectionType !== 'angle') {
      const visibleCount = landmarks.filter(l => (l.visibility || 0) > 0.5).length
      const imageSrc = `/images/cards/${ex.key}.png`
      
      if (visibleCount > 18) {
        updateHUD(ex.label, state.currentRep, ex.targetReps, nextExercise()?.label || null, 'TRACKING SUCCESSFUL - Body Visible', imageSrc)
      } else {
        updateHUD(ex.label, state.currentRep, ex.targetReps, nextExercise()?.label || null, 'TRACKING LOST! Adjust position.', imageSrc)
      }
      
      state.rafId = requestAnimationFrame(frameLoop)
      return
    }

    const points = extractPoints(landmarks, config.primaryJoints, 'auto', DEFAULT_TRACKING_CONFIG.minConfidence)

    if (points) {
      const rawAngle = calculateAngle(...points)
      const smoothed = smoothAngle(rawAngle, state.angleBuffer)

      const { newState, repCounted, feedback } = countRep(smoothed, state.repState, config)
      const stateChanged = state.repState !== newState
      state.repState = newState

      if (repCounted) {
        state.currentRep++
        speak(String(state.currentRep))

        // Sprinkle in some motivation!
        if (state.currentRep % 2 === 0 && state.currentRep < ex.targetReps) {
          const phrase = MOTIVATION_PHRASES[Math.floor(Math.random() * MOTIVATION_PHRASES.length)]
          speak(phrase)
        }

        const next = nextExercise()
        updateHUD(ex.label, state.currentRep, ex.targetReps, next?.label || null, feedback, imageSrc)

        if (state.currentRep >= ex.targetReps) {
          onSetComplete()
          return
        }
      } else if (feedback || stateChanged) {
        const next = nextExercise()
        updateHUD(ex.label, state.currentRep, ex.targetReps, next?.label || null, feedback, imageSrc)
      }
    } else {
      // Tracking lost for required joints
      const next = nextExercise()
      updateHUD(ex.label, state.currentRep, ex.targetReps, next?.label || null, 'TRACKING LOST! Adjust position.', imageSrc)
    }
  }

  state.rafId = requestAnimationFrame(frameLoop)
}

// ── Set complete ───────────────────────────────────────────────────────────────

async function onSetComplete() {
  unlockScreen()
  speak('Set complete!')

  const next = nextExercise()

  if (next) {
    state.phase = 'rest'
    hideHUD()
    await showRestScreen(15, next.label)

    // Move to next exercise
    state.currentExerciseIndex++
    state.currentRep = 0
    state.repState = 'idle'
    state.angleBuffer = []
    state.timerStart = null
    state.lastMotivationTime = null

    const upcoming = nextExercise()
    let imageSrc = `/images/cards/${next.key}.png`
    if (next.key === 'squat' || next.key === 'pushup') {
      imageSrc = `/images/${next.key}_up.png`
    }
    updateHUD(next.label, 0, next.targetReps, upcoming?.label || null, null, imageSrc)
    showHUD()
    lockScreen()
    state.phase = 'workout'
    state.rafId = requestAnimationFrame(frameLoop)
  } else {
    // All done
    state.phase = 'complete'
    hideHUD()
    stopCamera(state.stream)
    cancelAnimationFrame(state.rafId)

    const duration = durationSeconds()
    await completeSession(state.sessionId, state.exercises, duration)

    showCompleteScreen(state.exercises, duration, () => {
      init() // restart
    })
  }
}

// ── Boot ──────────────────────────────────────────────────────────────────────

async function init() {
  state.phase = 'setup'
  state.currentExerciseIndex = 0
  state.currentRep = 0
  state.repState = 'idle'
  state.angleBuffer = []
  state.timerStart = null
  state.lastMotivationTime = null
  state.sessionId = null
  state.startTime = null

  if (state.stream) { stopCamera(state.stream); state.stream = null }
  if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null }

  document.getElementById('app').classList.remove('hidden')

  // 1. Setup screen
  const { exercises, deviceId, testExerciseKey } = await setupScreen()
  
  if (testExerciseKey) {
    state.exercises = [{ key: testExerciseKey, label: EXERCISE_CONFIGS[testExerciseKey].label, targetReps: 999 }]
    const [, stream] = await Promise.all([
      initDetector(),
      startCamera(deviceId, video),
    ])
    state.stream = stream

    document.getElementById('test-overlay').classList.remove('hidden')
    showHUD()
    updateHUD(EXERCISE_CONFIGS[testExerciseKey].label + ' (TESTING)', 0, '∞', null, 'Test your tracking!', `/images/cards/${testExerciseKey}.png`)

    const finishTest = (status) => {
      if (status) {
        const testStatus = JSON.parse(localStorage.getItem('gym_test_status') || '{}')
        testStatus[testExerciseKey] = status
        localStorage.setItem('gym_test_status', JSON.stringify(testStatus))
      }
      document.getElementById('test-overlay').classList.add('hidden')
      hideHUD()
      init()
    }

    document.getElementById('test-works-btn').onclick = () => finishTest('works')
    document.getElementById('test-broken-btn').onclick = () => finishTest('broken')
    document.getElementById('test-cancel-btn').onclick = () => finishTest(null)

    state.phase = 'workout'
    state.rafId = requestAnimationFrame(frameLoop)
    return
  }

  state.exercises = exercises

  // 2. Init detector (parallel with camera start)
  const [, stream] = await Promise.all([
    initDetector(),
    startCamera(deviceId, video),
  ])
  state.stream = stream

  // 3. Start session in Supabase
  state.sessionId = await startSession(exercises.map((e) => e.key))
  state.startTime = Date.now()

  // 4. Start Calibration
  document.getElementById('calibration-screen').classList.remove('hidden')
  document.getElementById('calibration-status').textContent = 'Please step into the frame. Full body must be visible.'
  state.calibrationStart = null

  state.phase = 'calibration'
  state.rafId = requestAnimationFrame(frameLoop)
}

init()
