// setupScreen.js — exercise picker UI

import { EXERCISE_CONFIGS, EXERCISES_BY_CATEGORY, CATEGORY_ORDER } from '../exercises.js'
import { populateCameraSelect } from '../cameraManager.js'

/**
 * Render setup screen into #app.
 * @returns {Promise<{ exercises: Array, deviceId: string }>}
 *   exercises: [{ key, label, targetReps }]
 */
export function setupScreen() {
  return new Promise(async (resolve) => {
    const app = document.getElementById('app')
    const testStatus = JSON.parse(localStorage.getItem('gym_test_status') || '{}')

    app.innerHTML = `
      <div class="setup-card">
        <div class="setup-title">AI <span>Gym</span> Trainer</div>

        <div class="setup-section">
          <div class="setup-label">Login ID</div>
          <input type="text" id="login-id" class="login-input" placeholder="Enter your ID" value="${localStorage.getItem('gym_device_id') || ''}" />
        </div>

        <div class="setup-section">
          <div class="setup-label">Quick Presets</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="preset-btn" data-preset="full">Full Body</button>
            <button class="preset-btn" data-preset="legs">Leg Day</button>
            <button class="preset-btn" data-preset="core">Core & Cardio</button>
            <button class="preset-btn" data-preset="clear">Clear All</button>
          </div>
        </div>

        <div class="setup-section exercises-container">
          <div class="setup-label">Select Exercises</div>
          ${CATEGORY_ORDER.map(cat => {
            if (!EXERCISES_BY_CATEGORY[cat]) return ''
            return `
              <div class="category-title">${cat}</div>
              ${EXERCISES_BY_CATEGORY[cat].map((key, index) => {
                const cfg = EXERCISE_CONFIGS[key]
                const isChecked = (cat === 'Lower Body' && index === 0)
                const checkedAttr = isChecked ? 'checked' : ''
                return `
                  <label class="exercise-row ${isChecked ? 'selected' : ''}" id="row-${key}">
                    <input type="checkbox" name="${key}" ${checkedAttr} />
                    <div class="check-box" id="chk-${key}">${isChecked ? '✓' : ''}</div>
                    <img class="exercise-card-thumb" src="/images/cards/${key}.png" onerror="this.style.display='none'" />
                    <span class="exercise-name">${cfg.label}</span>
                    <input
                      type="number"
                      class="rep-input"
                      id="reps-${key}"
                      value="10"
                      min="1"
                      max="100"
                    />
                    <button class="test-btn ${testStatus[key] || ''}" data-key="${key}" title="Test tracking">
                      ${testStatus[key] === 'works' ? '✅' : testStatus[key] === 'broken' ? '❌' : 'Test'}
                    </button>
                  </label>
                `
              }).join('')}
            `
          }).join('')}
        </div>

        <div class="setup-section">
          <div class="setup-label">Camera</div>
          <select class="camera-select" id="camera-select"></select>
        </div>

        <button class="btn-primary" id="start-btn">Start Workout</button>
      </div>
    `

    // Populate camera devices
    const cameraSelect = document.getElementById('camera-select')
    await populateCameraSelect(cameraSelect)

    // Checkbox toggle styling
    Object.keys(EXERCISE_CONFIGS).forEach((key) => {
      const row = document.getElementById(`row-${key}`)
      if (!row) return
      const checkbox = row.querySelector('input[type="checkbox"]')
      const chkBox = document.getElementById(`chk-${key}`)

      row.addEventListener('click', (e) => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'number') return
        if (e.target.tagName === 'BUTTON') return // ignore test btn click
        checkbox.checked = !checkbox.checked
        row.classList.toggle('selected', checkbox.checked)
        chkBox.textContent = checkbox.checked ? '✓' : ''
      })

      const testBtn = row.querySelector('.test-btn')
      if (testBtn) {
        testBtn.addEventListener('click', (e) => {
          e.stopPropagation()
          const loginId = document.getElementById('login-id').value.trim()
          if (loginId) localStorage.setItem('gym_device_id', loginId)
          const deviceId = cameraSelect.value
          app.innerHTML = ''
          app.classList.add('hidden')
          resolve({ testExerciseKey: key, deviceId })
        })
      }
    })

    const PRESETS = {
      full: ['squat', 'pushup', 'dumbbellRow', 'shoulderPress', 'bicepCurl', 'situp', 'jumpingJack'],
      legs: ['squat', 'sumoSquat', 'lunge', 'dumbbellDeadlift', 'stepUp', 'bulgarianSplitSquat'],
      core: ['situp', 'russianTwist', 'pilatesHundred', 'pilatesRollUp', 'jumpingJack']
    }

    app.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = e.target.dataset.preset
        Object.keys(EXERCISE_CONFIGS).forEach(key => {
          const row = document.getElementById(`row-${key}`)
          if (!row) return
          const checkbox = row.querySelector('input[type="checkbox"]')
          const chkBox = document.getElementById(`chk-${key}`)
          
          if (type === 'clear') {
            checkbox.checked = false
          } else {
            checkbox.checked = PRESETS[type].includes(key)
          }
          
          row.classList.toggle('selected', checkbox.checked)
          chkBox.textContent = checkbox.checked ? '✓' : ''
        })
      })
    })

    // Start button
    document.getElementById('start-btn').addEventListener('click', () => {
      const selected = []
      Object.keys(EXERCISE_CONFIGS).forEach((key) => {
        const checkbox = document.querySelector(`input[name="${key}"]`)
        if (checkbox?.checked) {
          selected.push({
            key,
            label: EXERCISE_CONFIGS[key].label,
            targetReps: parseInt(document.getElementById(`reps-${key}`).value) || 10,
          })
        }
      })

      if (selected.length === 0) {
        alert('Select at least one exercise.')
        return
      }

      const loginId = document.getElementById('login-id').value.trim()
      if (loginId) {
        localStorage.setItem('gym_device_id', loginId)
      }

      const deviceId = cameraSelect.value
      app.innerHTML = ''
      app.classList.add('hidden')
      resolve({ exercises: selected, deviceId })
    })
  })
}
