import { createContext, useContext, useMemo, useRef, useState } from 'react'
import { KEYS, loadJSON, saveJSON } from '../lib/storage'
import { makeId } from '../lib/id'
import { DEFAULT_SPLITS, MAX_GOALS } from '../lib/constants'

const AppDataContext = createContext(null)

function seedDefaultSplits() {
  if (loadJSON(KEYS.splitsSeeded, false)) return loadJSON(KEYS.splits, [])
  const existing = loadJSON(KEYS.splits, [])
  if (existing.length > 0) {
    saveJSON(KEYS.splitsSeeded, true)
    return existing
  }
  const seeded = DEFAULT_SPLITS.map((split) => ({ ...split, id: makeId(), createdAt: Date.now() }))
  saveJSON(KEYS.splits, seeded)
  saveJSON(KEYS.splitsSeeded, true)
  return seeded
}

export function AppDataProvider({ children }) {
  const [workouts, setWorkoutsState] = useState(() => loadJSON(KEYS.workouts, []))
  const [prs, setPrsState] = useState(() => loadJSON(KEYS.prs, []))
  const [activeWorkout, setActiveWorkoutState] = useState(() =>
    loadJSON(KEYS.activeWorkout, null),
  )
  const [goals, setGoalsState] = useState(() => loadJSON(KEYS.goals, []))
  const [splits, setSplitsState] = useState(seedDefaultSplits)
  const [exerciseLogs, setExerciseLogsState] = useState(() => loadJSON(KEYS.exerciseLogs, []))
  const [profile, setProfileState] = useState(() => loadJSON(KEYS.profile, null))
  const [steps, setStepsState] = useState(() => loadJSON(KEYS.steps, []))

  // Updater functions passed to setState must stay pure (React Strict Mode replays them),
  // so side effects like saving a stopped workout read this ref instead of nesting setState calls.
  const activeWorkoutRef = useRef(activeWorkout)
  activeWorkoutRef.current = activeWorkout
  const goalsRef = useRef(goals)
  goalsRef.current = goals
  const prsRef = useRef(prs)
  prsRef.current = prs

  function setWorkouts(updater) {
    setWorkoutsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.workouts, next)
      return next
    })
  }

  function setPrs(updater) {
    setPrsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.prs, next)
      return next
    })
  }

  function setActiveWorkout(updater) {
    setActiveWorkoutState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.activeWorkout, next)
      return next
    })
  }

  function setGoals(updater) {
    setGoalsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.goals, next)
      return next
    })
  }

  function setSplits(updater) {
    setSplitsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.splits, next)
      return next
    })
  }

  function setExerciseLogs(updater) {
    setExerciseLogsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.exerciseLogs, next)
      return next
    })
  }

  function setProfile(updater) {
    setProfileState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.profile, next)
      return next
    })
  }

  function setSteps(updater) {
    setStepsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveJSON(KEYS.steps, next)
      return next
    })
  }

  const api = useMemo(() => {
    // The active workout gets its id up front (not just when stopped) so exercises can be
    // logged against it mid-session; stopWorkout() carries that same id into the saved record.
    function startWorkout(tags = []) {
      setActiveWorkout({ id: makeId(), startTime: Date.now(), tags })
    }

    function adjustActiveStartTime(deltaMinutes) {
      setActiveWorkout((prev) => {
        if (!prev) return prev
        const next = prev.startTime - deltaMinutes * 60 * 1000
        return { ...prev, startTime: Math.min(next, Date.now()) }
      })
    }

    function toggleActiveTag(tag) {
      setActiveWorkout((prev) => {
        if (!prev) return prev
        const tags = prev.tags ?? []
        const nextTags = tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]
        return { ...prev, tags: nextTags }
      })
    }

    // Returns the saved workout id (same id the active session had) so callers can offer an
    // undo that restores the active session, and so any mid-session exercise logs stay attached.
    function stopWorkout() {
      const prev = activeWorkoutRef.current
      if (!prev) return null
      const endTime = Date.now()
      const durationSeconds = Math.max(1, Math.round((endTime - prev.startTime) / 1000))
      setWorkouts((list) => [
        { id: prev.id, startTime: prev.startTime, endTime, durationSeconds, tags: prev.tags ?? [] },
        ...list,
      ])
      setActiveWorkout(null)
      return prev.id
    }

    function undoStopWorkout(workoutId, startTime, tags = []) {
      setWorkouts((list) => list.filter((w) => w.id !== workoutId))
      setActiveWorkout({ id: workoutId, startTime, tags })
    }

    function addWorkout({ startTime, endTime, tags = [] }) {
      const durationSeconds = Math.max(1, Math.round((endTime - startTime) / 1000))
      const workout = { id: makeId(), startTime, endTime, durationSeconds, tags }
      setWorkouts((list) => [workout, ...list])
      return workout
    }

    function deleteWorkout(id) {
      let removed = null
      setWorkouts((list) => {
        removed = list.find((w) => w.id === id) ?? null
        return list.filter((w) => w.id !== id)
      })
      return removed
    }

    function restoreWorkout(workout) {
      setWorkouts((list) => [workout, ...list].sort((a, b) => b.startTime - a.startTime))
    }

    function updateWorkout(id, patch) {
      setWorkouts((list) =>
        list.map((w) => {
          if (w.id !== id) return w
          const startTime = patch.startTime ?? w.startTime
          const endTime = patch.endTime ?? w.endTime
          const tags = patch.tags ?? w.tags ?? []
          const durationSeconds = Math.max(60, Math.round((endTime - startTime) / 1000))
          return { ...w, startTime, endTime, durationSeconds, tags }
        }),
      )
    }

    function addPR({ exercise, weight, reps }) {
      const pr = {
        id: makeId(),
        exercise,
        weight,
        reps,
        date: new Date().toISOString(),
      }
      setPrs((list) => [pr, ...list])
      return pr
    }

    function deletePR(id) {
      let removed = null
      setPrs((list) => {
        removed = list.find((p) => p.id === id) ?? null
        return list.filter((p) => p.id !== id)
      })
      return removed
    }

    function restorePR(pr) {
      setPrs((list) => [pr, ...list].sort((a, b) => new Date(b.date) - new Date(a.date)))
    }

    // Returns the created goal, or null if the 3-goal cap is already reached.
    function addGoal({ label, tag, targetMinutes }) {
      if (goalsRef.current.length >= MAX_GOALS) return null
      const goal = { id: makeId(), label, tag, targetMinutes, createdAt: Date.now() }
      setGoals((list) => [...list, goal])
      return goal
    }

    function updateGoalTarget(id, targetMinutes) {
      setGoals((list) => list.map((g) => (g.id === id ? { ...g, targetMinutes } : g)))
    }

    function deleteGoal(id) {
      let removed = null
      setGoals((list) => {
        removed = list.find((g) => g.id === id) ?? null
        return list.filter((g) => g.id !== id)
      })
      return removed
    }

    function restoreGoal(goal) {
      setGoals((list) => [...list, goal].sort((a, b) => a.createdAt - b.createdAt))
    }

    function addSplit({ name, tag, exerciseNames }) {
      const split = { id: makeId(), name, tag, exerciseNames, createdAt: Date.now() }
      setSplits((list) => [...list, split])
      return split
    }

    function updateSplit(id, patch) {
      setSplits((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)))
    }

    function deleteSplit(id) {
      let removed = null
      setSplits((list) => {
        removed = list.find((s) => s.id === id) ?? null
        return list.filter((s) => s.id !== id)
      })
      return removed
    }

    function restoreSplit(split) {
      setSplits((list) => [...list, split].sort((a, b) => a.createdAt - b.createdAt))
    }

    // Logs a set and, if it beats (or starts) the exercise's PR, quietly records that too.
    // Returns { log, newPR } so the caller can show a "New PR!" toast.
    function addExerciseLog({ workoutId, exercise, weight, reps, sets }) {
      const log = {
        id: makeId(),
        workoutId,
        exercise,
        weight,
        reps,
        sets,
        date: new Date().toISOString(),
      }
      setExerciseLogs((list) => [log, ...list])

      const currentBest = prsRef.current.find((p) => p.exercise === exercise)
      let newPR = null
      if (!currentBest || weight > currentBest.weight) {
        newPR = addPR({ exercise, weight, reps })
      }
      return { log, newPR }
    }

    function deleteExerciseLog(id) {
      let removed = null
      setExerciseLogs((list) => {
        removed = list.find((l) => l.id === id) ?? null
        return list.filter((l) => l.id !== id)
      })
      return removed
    }

    function restoreExerciseLog(log) {
      setExerciseLogs((list) => [log, ...list].sort((a, b) => new Date(b.date) - new Date(a.date)))
    }

    function saveProfile(patch) {
      setProfile((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }))
    }

    // One entry per date (YYYY-MM-DD), upserted — source is 'manual' or 'google_fit'.
    function setStepsForDate(date, count, source = 'manual') {
      setSteps((list) => {
        const next = list.filter((s) => s.date !== date)
        next.push({ date, count, source })
        return next.sort((a, b) => a.date.localeCompare(b.date))
      })
    }

    // Wholesale restore from a backup (Drive or a local file). Missing fields are left untouched.
    function replaceAllData({
      workouts: w,
      prs: p,
      goals: g,
      activeWorkout: a,
      splits: s,
      exerciseLogs: e,
      profile: pr,
      steps: st,
    } = {}) {
      if (Array.isArray(w)) setWorkouts(w)
      if (Array.isArray(p)) setPrs(p)
      if (Array.isArray(g)) setGoals(g)
      if (a !== undefined) setActiveWorkout(a)
      if (Array.isArray(s)) setSplits(s)
      if (Array.isArray(e)) setExerciseLogs(e)
      if (pr !== undefined) setProfile(pr)
      if (Array.isArray(st)) setSteps(st)
    }

    return {
      startWorkout,
      adjustActiveStartTime,
      toggleActiveTag,
      stopWorkout,
      undoStopWorkout,
      addWorkout,
      deleteWorkout,
      restoreWorkout,
      updateWorkout,
      addPR,
      deletePR,
      restorePR,
      addGoal,
      updateGoalTarget,
      deleteGoal,
      restoreGoal,
      addSplit,
      updateSplit,
      deleteSplit,
      restoreSplit,
      addExerciseLog,
      deleteExerciseLog,
      restoreExerciseLog,
      saveProfile,
      setStepsForDate,
      replaceAllData,
    }
  }, [])

  const value = useMemo(
    () => ({ workouts, prs, activeWorkout, goals, splits, exerciseLogs, profile, steps, ...api }),
    [workouts, prs, activeWorkout, goals, splits, exerciseLogs, profile, steps, api],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
