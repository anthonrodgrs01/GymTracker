import { useMemo, useState } from 'react'
import { ExerciseLogForm } from '../components/ExerciseLogForm'
import { GoalsSection } from '../components/GoalsSection'
import { PastWorkoutForm } from '../components/PastWorkoutForm'
import { StepsSection } from '../components/StepsSection'
import { TagPills } from '../components/TagPills'
import { useAppData } from '../hooks/AppDataContext'
import { useElapsedSeconds } from '../hooks/useElapsedSeconds'
import { useUndoToast } from '../hooks/UndoToastContext'
import { formatClock, formatHoursMinutes, formatTimeOfDay } from '../lib/time'

export function HomeScreen() {
  const {
    activeWorkout,
    goals,
    splits,
    startWorkout,
    stopWorkout,
    undoStopWorkout,
    adjustActiveStartTime,
    toggleActiveTag,
    addWorkout,
    deleteWorkout,
  } = useAppData()
  const { showUndo } = useUndoToast()
  const [showPastForm, setShowPastForm] = useState(false)
  const [preStartTags, setPreStartTags] = useState([])
  const [showExerciseLog, setShowExerciseLog] = useState(false)
  const [lastStoppedWorkoutId, setLastStoppedWorkoutId] = useState(null)

  const loggingWorkoutId = activeWorkout?.id ?? lastStoppedWorkoutId

  const elapsed = useElapsedSeconds(activeWorkout?.startTime ?? null)

  const availableTags = useMemo(
    () => [...new Set(goals.map((g) => g.tag).filter(Boolean))],
    [goals],
  )

  function togglePreStartTag(tag) {
    setPreStartTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function handleStart(tags = preStartTags) {
    startWorkout(tags)
    setPreStartTags([])
    setLastStoppedWorkoutId(null)
    setShowExerciseLog(false)
  }

  function handleStop() {
    const startTime = activeWorkout.startTime
    const tags = activeWorkout.tags ?? []
    const id = stopWorkout()
    if (!id) return
    setLastStoppedWorkoutId(id)
    showUndo(`Workout saved · ${formatHoursMinutes(elapsed)}`, () =>
      undoStopWorkout(id, startTime, tags),
    )
  }

  function handleLogPast(payload) {
    const workout = addWorkout(payload)
    setShowPastForm(false)
    showUndo('Past workout logged', () => deleteWorkout(workout.id))
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-10">
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-4">
        <h1 className="text-sm font-medium uppercase tracking-wide text-zinc-500">Gym Tracker</h1>

        <StepsSection />

        <GoalsSection />

        {!activeWorkout && splits.length > 0 && (
          <div className="space-y-1">
            <span className="text-xs text-zinc-500">Splits</span>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {splits.map((split) => (
                <button
                  key={split.id}
                  type="button"
                  onClick={() => handleStart([split.tag])}
                  className="shrink-0 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 active:bg-zinc-800"
                >
                  ▶ {split.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeWorkout ? (
          <div className="flex flex-col items-center gap-2 pt-2">
            <p className="text-sm text-zinc-500">
              Started {formatTimeOfDay(activeWorkout.startTime)}
            </p>
            <p className="font-mono text-6xl font-semibold tabular-nums text-zinc-50">
              {formatClock(elapsed)}
            </p>
          </div>
        ) : (
          <div className="pt-2 text-center text-zinc-500">
            <p>Ready when you are.</p>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-4 pb-8">
        {activeWorkout && (
          <div className="flex items-center justify-center gap-3">
            <span className="text-xs text-zinc-500">Backdate start</span>
            <button
              type="button"
              onClick={() => adjustActiveStartTime(-5)}
              className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-200 active:bg-zinc-700"
            >
              -5m
            </button>
            <button
              type="button"
              onClick={() => adjustActiveStartTime(5)}
              className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-200 active:bg-zinc-700"
            >
              +5m
            </button>
          </div>
        )}

        {availableTags.length > 0 && !showPastForm && (
          <div className="space-y-1">
            <span className="text-xs text-zinc-500">Tags</span>
            <TagPills
              tags={availableTags}
              selected={activeWorkout ? activeWorkout.tags ?? [] : preStartTags}
              onToggle={activeWorkout ? toggleActiveTag : togglePreStartTag}
            />
          </div>
        )}

        {activeWorkout && (
          <button
            type="button"
            onClick={handleStop}
            className="w-full rounded-2xl bg-red-500/90 py-5 text-lg font-bold text-white shadow-lg shadow-red-500/20 active:bg-red-500"
          >
            Stop Workout
          </button>
        )}

        {!activeWorkout && !showPastForm && (
          <>
            <button
              type="button"
              onClick={() => handleStart()}
              className="w-full rounded-2xl bg-lime-500 py-5 text-lg font-bold text-zinc-950 shadow-lg shadow-lime-500/20 active:bg-lime-400"
            >
              Start Workout
            </button>
            <button
              type="button"
              onClick={() => setShowPastForm(true)}
              className="w-full text-center text-sm text-zinc-500 underline-offset-4 active:text-zinc-300"
            >
              + Log Past Workout
            </button>
          </>
        )}

        {!activeWorkout && showPastForm && (
          <PastWorkoutForm
            onSubmit={handleLogPast}
            onCancel={() => setShowPastForm(false)}
            availableTags={availableTags}
          />
        )}

        {loggingWorkoutId && !showPastForm && (
          <>
            <button
              type="button"
              onClick={() => setShowExerciseLog((v) => !v)}
              className="w-full text-center text-sm text-zinc-500 underline-offset-4 active:text-zinc-300"
            >
              {showExerciseLog ? 'Hide Exercise Log' : '+ Log Exercise'}
            </button>
            {showExerciseLog && <ExerciseLogForm workoutId={loggingWorkoutId} />}
          </>
        )}
      </div>
    </div>
  )
}
