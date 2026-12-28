import { EXERCISE_CATEGORIES } from './exercises'

export const EXERCISES = ['Barbell Squats', 'Bench Press', 'Barbell Rows']

export const DURATION_PRESETS_MIN = [45, 60, 90]

export const MAX_GOALS = 3

// Seeded once, on first load, into the `splits` collection — fully editable/deletable after that.
export const DEFAULT_SPLITS = Object.entries(EXERCISE_CATEGORIES).map(([name, exerciseNames]) => ({
  name,
  tag: name,
  exerciseNames,
}))
