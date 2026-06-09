// workoutScreen.js — live HUD renderer

const hud = () => document.getElementById('hud')
const hudExercise = () => document.getElementById('hud-exercise')
const hudReps = () => document.getElementById('hud-reps')
const hudBar = () => document.getElementById('hud-progress-bar')
const hudNext = () => document.getElementById('hud-next')

/**
 * Show the HUD overlay.
 */
export function showHUD() {
  hud().classList.remove('hidden')
}

/**
 * Hide the HUD overlay.
 */
export function hideHUD() {
  hud().classList.add('hidden')
}

/**
 * Update HUD with current workout state.
 * @param {string} exerciseLabel
 * @param {number} currentRep
 * @param {number} targetReps
 * @param {string} [nextLabel]  name of next exercise, or null if last
 * @param {string} [feedback]  form feedback
 * @param {string} [imageSrc]  URL to animation frame
 */
export function updateHUD(exerciseLabel, currentRep, targetReps, nextLabel, feedback = null, imageSrc = null) {
  hudExercise().textContent = exerciseLabel
  hudReps().textContent = `${currentRep} / ${targetReps}`

  const pct = Math.min((currentRep / targetReps) * 100, 100)
  hudBar().style.width = `${pct}%`

  hudNext().textContent = nextLabel ? `Next: ${nextLabel}` : 'Last exercise'

  const feedbackEl = document.getElementById('hud-feedback')
  if (feedback) {
    feedbackEl.textContent = feedback
    feedbackEl.classList.remove('hidden')
  } else {
    feedbackEl.classList.add('hidden')
  }

  const imgEl = document.getElementById('hud-img')
  if (imageSrc) {
    imgEl.src = imageSrc
    imgEl.classList.remove('hidden')
  } else {
    imgEl.classList.add('hidden')
  }
}

/**
 * Show rest screen between sets.
 * @param {number} seconds  countdown duration
 * @param {string} nextLabel
 * @returns {Promise<void>}  resolves when rest is done
 */
export function showRestScreen(seconds, nextLabel) {
  return new Promise((resolve) => {
    const restScreen = document.getElementById('rest-screen')
    const timerEl = document.getElementById('rest-timer')
    const nextEl = document.getElementById('rest-next-label')

    nextEl.textContent = nextLabel ? `Next: ${nextLabel}` : ''
    restScreen.classList.remove('hidden')

    let remaining = seconds
    timerEl.textContent = remaining

    const interval = setInterval(() => {
      remaining--
      timerEl.textContent = remaining
      if (remaining <= 0) {
        clearInterval(interval)
        restScreen.classList.add('hidden')
        resolve()
      }
    }, 1000)
  })
}

/**
 * Show completion screen with session summary.
 * @param {Array<{label:string, targetReps:number}>} exercises
 * @param {number} durationSeconds
 * @param {function} onRestart
 */
export function showCompleteScreen(exercises, durationSeconds, onRestart) {
  hideHUD()
  const screen = document.getElementById('complete-screen')
  const summary = document.getElementById('complete-summary')
  const restartBtn = document.getElementById('complete-restart')

  const totalReps = exercises.reduce((sum, e) => sum + e.targetReps, 0)
  const mins = Math.floor(durationSeconds / 60)
  const secs = durationSeconds % 60

  summary.innerHTML = exercises
    .map((e) => `${e.label}: ${e.targetReps} reps`)
    .join('<br/>')
  summary.innerHTML += `<br/><br/>Total: ${totalReps} reps · ${mins}m ${secs}s`

  screen.classList.remove('hidden')
  restartBtn.addEventListener('click', () => {
    screen.classList.add('hidden')
    onRestart()
  }, { once: true })
}
