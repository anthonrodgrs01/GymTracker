const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const MAX_STREAK_LOOKBACK_WEEKS = 520 // ~10 years, just a sane upper bound

// Week runs Monday 00:00 -> Sunday 23:59:59.999, local time.
export function startOfWeek(epochMs) {
  const d = new Date(epochMs)
  const day = d.getDay() // 0 = Sun ... 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diffToMonday)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function endOfWeek(epochMs) {
  return startOfWeek(epochMs) + WEEK_MS - 1
}

function workoutMatchesGoal(workout, goal) {
  if (goal.tag == null) return true
  return (workout.tags ?? []).includes(goal.tag)
}

export function minutesForGoalInWeek(workouts, goal, weekStartMs) {
  const weekEndMs = weekStartMs + WEEK_MS - 1
  return workouts
    .filter((w) => w.startTime >= weekStartMs && w.startTime <= weekEndMs)
    .filter((w) => workoutMatchesGoal(w, goal))
    .reduce((sum, w) => sum + w.durationSeconds / 60, 0)
}

// Streak = consecutive completed weeks ending last week, plus +1 if this week's target is already hit.
export function computeGoalProgress(workouts, goal, now = Date.now()) {
  const currentWeekStart = startOfWeek(now)
  const currentMinutes = minutesForGoalInWeek(workouts, goal, currentWeekStart)

  let streak = 0
  let cursor = currentWeekStart - WEEK_MS
  for (let i = 0; i < MAX_STREAK_LOOKBACK_WEEKS; i++) {
    const minutes = minutesForGoalInWeek(workouts, goal, cursor)
    if (minutes < goal.targetMinutes) break
    streak++
    cursor -= WEEK_MS
  }

  if (currentMinutes >= goal.targetMinutes) streak += 1

  return { currentMinutes, targetMinutes: goal.targetMinutes, streak }
}
