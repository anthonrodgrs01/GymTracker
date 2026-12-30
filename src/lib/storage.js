export const KEYS = {
  workouts: 'gym_workouts',
  prs: 'gym_prs',
  activeWorkout: 'gym_active_workout',
  goals: 'gym_goals',
  splits: 'gym_splits',
  exerciseLogs: 'gym_exercise_logs',
  splitsSeeded: 'gym_splits_seeded',
  profile: 'gym_profile',
  steps: 'gym_steps',
}

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage unavailable (private mode, quota) — fail silently, app stays usable in-memory.
  }
}
