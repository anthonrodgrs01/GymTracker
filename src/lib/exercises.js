// Starter exercise lists, grouped by muscle group. Users can always type a custom
// exercise name too — these are just a head start, not a closed list.
export const EXERCISE_CATEGORIES = {
  Chest: [
    'Flat Bench',
    'Incline Bench',
    'Decline Bench',
    'Pec Fly',
    'Cable Fly',
    'Flat Bench (Dumbbell)',
    'Incline Bench (Dumbbell)',
    'Decline Bench (Dumbbell)',
    'Pec Fly (Dumbbell)',
    'Cable Fly (Dumbbell)',
  ],
  Back: [
    'Deadlift',
    'Barbell Rows',
    'Lat Pulldown',
    'Seated Cable Row',
    'Pull-Up',
    'T-Bar Row',
  ],
  Legs: [
    'Barbell Squats',
    'Leg Press',
    'Romanian Deadlift',
    'Leg Extension',
    'Leg Curl',
    'Walking Lunge',
  ],
  Shoulders: [
    'Overhead Press',
    'Lateral Raise',
    'Front Raise',
    'Rear Delt Fly',
    'Arnold Press',
    'Shrugs',
  ],
  Arms: [
    'Barbell Curl',
    'Hammer Curl',
    'Tricep Pushdown',
    'Skull Crusher',
    'Preacher Curl',
    'Dips',
  ],
}

export const EXERCISE_GROUPS = Object.keys(EXERCISE_CATEGORIES)
