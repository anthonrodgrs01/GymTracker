import { createContext, useContext, useMemo, useRef, useState } from 'react'
import { KEYS, loadJSON, saveJSON } from '../lib/storage'
import { makeId } from '../lib/id'
import { MAX_GOALS } from '../lib/constants'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const [workouts, setWorkoutsState] = useState(() => loadJSON(KEYS.workouts, []))
  const [prs, setPrsState] = useState(() => loadJSON(KEYS.prs, []))
  const [activeWorkout, setActiveWorkoutState] = useState(() =>
    loadJSON(KEYS.activeWorkout, null),
  )
  const [goals, setGoalsState] = useState(() => loadJSON(KEYS.goals, []))

  // Updater functions passed to setState must stay pure (React Strict Mode replays them),
  // so side effects like saving a stopped workout read this ref instead of nesting setState calls.
  const activeWorkoutRef = useRef(activeWorkout)
  activeWorkoutRef.current = activeWorkout
  const goalsRef = useRef(goals)
  goalsRef.current = goals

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

  const api = useMemo(() => {
    function startWorkout(tags = []) {
      setActiveWorkout({ startTime: Date.now(), tags })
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

    // Returns the saved workout id so callers can offer an undo that restores the active session.
    function stopWorkout() {
      const prev = activeWorkoutRef.current
      if (!prev) return null
      const endTime = Date.now()
      const durationSeconds = Math.max(1, Math.round((endTime - prev.startTime) / 1000))
      const savedId = makeId()
      setWorkouts((list) => [
        { id: savedId, startTime: prev.startTime, endTime, durationSeconds, tags: prev.tags ?? [] },
        ...list,
      ])
      setActiveWorkout(null)
      return savedId
    }

    function undoStopWorkout(workoutId, startTime, tags = []) {
      setWorkouts((list) => list.filter((w) => w.id !== workoutId))
      setActiveWorkout({ startTime, tags })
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
    }
  }, [])

  const value = useMemo(
    () => ({ workouts, prs, activeWorkout, goals, ...api }),
    [workouts, prs, activeWorkout, goals, api],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
