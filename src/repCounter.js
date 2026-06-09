// repCounter.js — pure functions, no side effects

/**
 * Calculate angle in degrees at joint B formed by points A→B→C.
 * @param {{x:number, y:number}} a
 * @param {{x:number, y:number}} b  (the joint)
 * @param {{x:number, y:number}} c
 * @returns {number} angle in degrees [0, 180]
 */
export function calculateAngle(a, b, c) {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)
  let angle = Math.abs((radians * 180) / Math.PI)
  if (angle > 180) angle = 360 - angle
  return angle
}

/**
 * Rolling average of last N values.
 * @param {number} newAngle
 * @param {number[]} buffer  mutable array (max 3 items)
 * @param {number} [windowSize=3]
 * @returns {number} smoothed angle
 */
export function smoothAngle(newAngle, buffer, windowSize = 3) {
  buffer.push(newAngle)
  if (buffer.length > windowSize) buffer.shift()
  return buffer.reduce((sum, v) => sum + v, 0) / buffer.length
}

/**
 * Rep state machine — pure, no mutation of external state.
 * @param {number} angle  current smoothed angle
 * @param {'idle'|'down'|'up'} state  current state
 * @param {Object} config
 * @returns {{ newState: string, repCounted: boolean, feedback: string|null }}
 */
export function countRep(angle, state, config) {
  const { up, down } = config.thresholds
  let feedback = null

  // Some exercises go from up -> down (squat), others from down -> up (bicep curl)
  // Let's assume standard up > down logic for squats, pushups, etc.
  // Wait, bicep curl has down: 150, up: 40.
  // If up < down, the logic is reversed!
  const isReverse = up < down

  if (state === 'idle' || state === 'up') {
    if ((!isReverse && angle < down) || (isReverse && angle > down)) {
      return { newState: 'down', repCounted: false, feedback: 'Good depth!' }
    } else if ((!isReverse && angle < up - 15) || (isReverse && angle > up + 15)) {
      feedback = 'Keep going!'
    }
  }

  if (state === 'down') {
    if ((!isReverse && angle > up) || (isReverse && angle < up)) {
      return { newState: 'up', repCounted: true, feedback: 'Great rep!' }
    } else if ((!isReverse && angle > down + 15) || (isReverse && angle < down - 15)) {
      feedback = 'Finish the rep!'
    }
  }

  return { newState: state, repCounted: false, feedback }
}

/**
 * Extract the 3 landmark {x,y} points for a given exercise config
 * from a MediaPipe landmark array.
 * @param {Array} landmarks  full 33-point array from MediaPipe
 * @param {Object|Array} indicesMap  {left: [], right: []} or [a,b,c]
 * @param {string} activeSide 'auto' | 'left' | 'right'
 * @param {number} minConfidence minimum visibility (0.0 to 1.0)
 * @returns {[{x,y},{x,y},{x,y}] | null}
 */
export function extractPoints(landmarks, indicesMap, activeSide = 'auto', minConfidence = 0.7) {
  if (!landmarks || landmarks.length < 33) return null
  
  let best = []
  if (Array.isArray(indicesMap)) {
    best = indicesMap
  } else if (activeSide === 'left' && indicesMap.left) {
    best = indicesMap.left
  } else if (activeSide === 'right' && indicesMap.right) {
    best = indicesMap.right
  } else {
    const getVis = (indices) => indices.reduce((sum, i) => sum + (landmarks[i].visibility || 0), 0)
    const leftVis = getVis(indicesMap.left)
    const rightVis = getVis(indicesMap.right)
    best = leftVis > rightVis ? indicesMap.left : indicesMap.right
  }

  for (let i of best) {
    if (landmarks[i].visibility < minConfidence) return null
  }

  const [ai, bi, ci] = best
  return [
    { x: landmarks[ai].x, y: landmarks[ai].y },
    { x: landmarks[bi].x, y: landmarks[bi].y },
    { x: landmarks[ci].x, y: landmarks[ci].y },
  ]
}
