// exercises.js — production-grade exercise configs

export const DEFAULT_TRACKING_CONFIG = {
  smoothing: true,
  debounceMs: 400,
  minConfidence: 0.7,
  cooldownMs: 300,
}

export const TIER_A_EXERCISES = {
  squat: {
    label: 'Squat',
    category: 'Lower Body',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] },
    thresholds: { up: 165, down: 90 },
  },
  gobletSquat: {
    label: 'Goblet Squat',
    category: 'Lower Body',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] },
    thresholds: { up: 165, down: 85 },
  },
  sumoSquat: {
    label: 'Sumo Squat',
    category: 'Lower Body',
    detectionType: 'angle',
    reliability: 'medium',
    primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] },
    thresholds: { up: 160, down: 100 }, // Loosened down threshold
  },
  pushup: {
    label: 'Push-Up',
    category: 'Chest & Back',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] },
    thresholds: { up: 160, down: 80 },
  },
  bicepCurl: {
    label: 'Bicep Curl',
    category: 'Biceps',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] },
    thresholds: { down: 150, up: 40 },
  },
  hammerCurl: {
    label: 'Hammer Curl',
    category: 'Biceps',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] },
    thresholds: { down: 150, up: 40 },
  },
  shoulderPress: {
    label: 'Shoulder Press',
    category: 'Shoulders',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [13, 11, 23], right: [14, 12, 24] },
    thresholds: { down: 85, up: 165 },
  },
  tricepExtension: {
    label: 'Tricep Extension',
    category: 'Triceps',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] },
    thresholds: { down: 60, up: 155 },
  },
  situp: {
    label: 'Sit-Up',
    category: 'Core',
    detectionType: 'angle',
    reliability: 'medium',
    primaryJoints: { left: [11, 23, 25], right: [12, 24, 26] },
    thresholds: { down: 100, up: 45 },
  },
  jumpingJack: {
    label: 'Jumping Jack',
    category: 'Cardio',
    detectionType: 'angle',
    reliability: 'high',
    primaryJoints: { left: [23, 11, 15], right: [24, 12, 16] }, // Shoulder abduction
    thresholds: { down: 60, up: 140 },
  },
  lunge: {
    label: 'Lunge',
    category: 'Lower Body',
    detectionType: 'angle',
    reliability: 'medium',
    primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] },
    thresholds: { up: 155, down: 110 }, // Loosened thresholds
  },
}

export const TIER_B_EXERCISES = {
  dumbbellDeadlift: { label: 'Dumbbell Deadlift', category: 'Lower Body', detectionType: 'angle', reliability: 'medium', notes: 'Needs hip + knee validation', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 170, down: 120 } },
  dumbbellRow: { label: 'Dumbbell Row', category: 'Chest & Back', detectionType: 'angle', reliability: 'medium', notes: 'Requires side-facing camera' },
  reverseFly: { label: 'Reverse Fly', category: 'Chest & Back', detectionType: 'angle', reliability: 'medium', notes: 'Depth ambiguity issues' },
  frontRaise: { label: 'Front Raise', category: 'Shoulders', detectionType: 'angle', reliability: 'medium', notes: 'Can confuse with shoulder press' },
  lateralRaise: { label: 'Lateral Raise', category: 'Shoulders', detectionType: 'angle', reliability: 'medium', notes: 'Requires stable shoulder tracking' },
  uprightRow: { label: 'Upright Row', category: 'Shoulders', detectionType: 'angle', reliability: 'medium', notes: 'Wrist occlusion possible' },
  bulgarianSplitSquat: { label: 'Bulgarian Split Squat', category: 'Lower Body', detectionType: 'angle', reliability: 'medium', notes: 'Back leg often occluded', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 155, down: 100 } },
  stepUp: { label: 'Step-Up', category: 'Lower Body', detectionType: 'angle', reliability: 'medium', notes: 'Needs vertical hip tracking', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 165, down: 110 } },
  dumbbellThruster: { label: 'Dumbbell Thruster', category: 'Lower Body', detectionType: 'angle', reliability: 'medium', notes: 'Squat tracking', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 160, down: 100 } },
  concentrationCurl: { label: 'Concentration Curl', category: 'Biceps', detectionType: 'angle', reliability: 'medium', notes: 'Camera angle sensitive' },
  tricepKickback: { label: 'Tricep Kickback', category: 'Triceps', detectionType: 'angle', reliability: 'medium', notes: 'Requires side view' },
}

export const TIER_C_EXERCISES = {
  russianTwist: { label: 'Russian Twist', category: 'Core', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 23, 25], right: [12, 24, 26] }, thresholds: { up: 120, down: 70 } },
  dumbbellFly: { label: 'Dumbbell Fly', category: 'Chest & Back', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 170, down: 120 } },
  pilatesRollUp: { label: 'Pilates Roll Up', category: 'Core', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 23, 25], right: [12, 24, 26] }, thresholds: { up: 160, down: 80 } },
  pilatesHundred: { label: 'Pilates Hundred', category: 'Core', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 175, down: 150 } },
  pilatesSingleLeg: { label: 'Single Leg Stretch', category: 'Core', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 150, down: 80 } },
  pilatesLegCircle: { label: 'Leg Circle', category: 'Glutes & Hips', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 160, down: 100 } },
  alternatingPress: { label: 'Alternating Press', category: 'Shoulders', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [13, 11, 23], right: [14, 12, 24] }, thresholds: { up: 160, down: 90 } },
  alternatingCurl: { label: 'Alternating Curl', category: 'Biceps', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 50, down: 140 } },
  alternatingFrontRaise: { label: 'Alternating Front Raise', category: 'Shoulders', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 11, 13], right: [24, 12, 14] }, thresholds: { up: 90, down: 20 } },
  alternatingLateralRaise: { label: 'Alternating Lateral Raise', category: 'Shoulders', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 11, 13], right: [24, 12, 14] }, thresholds: { up: 85, down: 25 } },
}

export const TIER_D_EXERCISES = {
  stretchNeckSide: { label: 'Neck Side Stretch', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 160, down: 100 } },
  stretchNeckForward: { label: 'Neck Forward Stretch', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 160, down: 100 } },
  stretchWrist: { label: 'Wrist Stretch', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 170, down: 110 } },
  stretchChildsPose: { label: 'Childs Pose', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 23, 25], right: [12, 24, 26] }, thresholds: { up: 150, down: 60 } },
  stretchChestOpener: { label: 'Chest Opener', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 11, 13], right: [24, 12, 14] }, thresholds: { up: 130, down: 40 } },
  stretchInnerThigh: { label: 'Inner Thigh Stretch', category: 'Stretches', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 25, 27], right: [24, 26, 28] }, thresholds: { up: 160, down: 90 } },
  frontHold: { label: 'Front Hold', category: 'Shoulders', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [23, 11, 13], right: [24, 12, 14] }, thresholds: { up: 95, down: 40 } },
  staticCurlHold: { label: 'Static Curl Hold', category: 'Biceps', detectionType: 'angle', reliability: 'low', primaryJoints: { left: [11, 13, 15], right: [12, 14, 16] }, thresholds: { up: 150, down: 70 } },
}

// We only expose Tier A for active workout for MVP (or Tier A + B)
// Let's combine A and B to show them in the UI, but maybe warn for B
export const EXERCISE_CONFIGS = {
  ...TIER_A_EXERCISES,
  ...TIER_B_EXERCISES,
  ...TIER_C_EXERCISES,
  ...TIER_D_EXERCISES,
}

export const EXERCISE_KEYS = Object.keys(EXERCISE_CONFIGS)

export const EXERCISES_BY_CATEGORY = EXERCISE_KEYS.reduce((acc, key) => {
  const cat = EXERCISE_CONFIGS[key].category ?? 'Uncategorized'
  if (!acc[cat]) acc[cat] = []
  acc[cat].push(key)
  return acc
}, {})

export const CATEGORY_ORDER = [
  'Lower Body',
  'Chest & Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Core',
  'Glutes & Hips',
  'Cardio',
  'Stretches',
]