import { useEffect, useMemo, useRef, useState } from 'react'
import { BackupSection } from '../components/BackupSection'
import { PastWorkoutForm } from '../components/PastWorkoutForm'
import { ProfileSection } from '../components/ProfileSection'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import {
  combineDateAndTime,
  dateInputValue,
  endOfDay,
  endOfMonth,
  endOfYear,
  formatDateShort,
  formatHoursMinutes,
  startOfDay,
  startOfMonth,
  startOfYear,
} from '../lib/time'
import { SessionRow } from '../components/SessionRow'

const MODES = ['Day', 'Month', 'Year', 'Custom']

function rangeForMode(mode, customStart, customEnd) {
  const now = Date.now()
  if (mode === 'Day') return [startOfDay(now), endOfDay(now)]
  if (mode === 'Month') return [startOfMonth(now), endOfMonth(now)]
  if (mode === 'Year') return [startOfYear(now), endOfYear(now)]
  // Custom
  const start = customStart ? combineDateAndTime(customStart, '00:00') : startOfDay(now)
  const end = customEnd ? combineDateAndTime(customEnd, '23:59') : endOfDay(now)
  return [start, end]
}

export function StatsScreen() {
  const { workouts, goals, addWorkout, deleteWorkout, restoreWorkout, updateWorkout } =
    useAppData()
  const { showUndo } = useUndoToast()

  const availableTags = useMemo(
    () => [...new Set(goals.map((g) => g.tag).filter(Boolean))],
    [goals],
  )

  const [mode, setMode] = useState('Day')
  const [customStart, setCustomStart] = useState(dateInputValue(Date.now()))
  const [customEnd, setCustomEnd] = useState(dateInputValue(Date.now()))
  const [showPastForm, setShowPastForm] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const pushedHistoryFor = useRef(null)

  // An expanded drawer pushes a history entry so the hardware/browser back button
  // collapses it instead of navigating away from (or exiting) the app.
  useEffect(() => {
    function onPopState() {
      if (pushedHistoryFor.current) {
        pushedHistoryFor.current = null
        setExpandedId(null)
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function collapseExpanded() {
    setExpandedId(null)
    if (pushedHistoryFor.current) {
      pushedHistoryFor.current = null
      history.back()
    }
  }

  function handleToggle(id) {
    if (expandedId === id) {
      collapseExpanded()
      return
    }
    if (expandedId == null) {
      history.pushState({ sessionDrawer: id }, '')
    } else {
      history.replaceState({ sessionDrawer: id }, '')
    }
    pushedHistoryFor.current = id
    setExpandedId(id)
  }

  const [rangeStart, rangeEnd] = useMemo(
    () => rangeForMode(mode, customStart, customEnd),
    [mode, customStart, customEnd],
  )

  const sessionsInRange = useMemo(
    () =>
      workouts
        .filter((w) => w.startTime >= rangeStart && w.startTime <= rangeEnd)
        .sort((a, b) => b.startTime - a.startTime),
    [workouts, rangeStart, rangeEnd],
  )

  const totalSeconds = sessionsInRange.reduce((sum, w) => sum + w.durationSeconds, 0)
  const distinctDays = new Set(sessionsInRange.map((w) => dateInputValue(w.startTime))).size

  function handleLogPast(payload) {
    const workout = addWorkout(payload)
    setShowPastForm(false)
    showUndo('Past workout logged', () => deleteWorkout(workout.id))
  }

  function handleDelete(workout) {
    deleteWorkout(workout.id)
    collapseExpanded()
    showUndo(`Session deleted · ${formatDateShort(workout.startTime)}`, () =>
      restoreWorkout(workout),
    )
  }

  return (
    <div className="flex flex-1 flex-col px-5 pb-8 pt-8">
      <h1 className="mb-4 text-sm font-medium uppercase tracking-wide text-zinc-500">Stats</h1>

      <div className="grid grid-cols-4 gap-1 rounded-xl bg-zinc-900 p-1">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg py-2 text-xs font-semibold ${
              mode === m ? 'bg-lime-500 text-zinc-950' : 'text-zinc-400'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === 'Custom' && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            Start Date
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-lg bg-zinc-800 px-2 py-2 text-sm text-zinc-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            End Date
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-lg bg-zinc-800 px-2 py-2 text-sm text-zinc-100"
            />
          </label>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-zinc-900 p-4">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Total Hours</p>
          <p className="mt-1 text-2xl font-bold text-zinc-50">
            {formatHoursMinutes(totalSeconds)}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-900 p-4">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Days Trained</p>
          <p className="mt-1 text-2xl font-bold text-zinc-50">{distinctDays}</p>
        </div>
      </div>

      <div className="mt-5">
        {!showPastForm && (
          <button
            type="button"
            onClick={() => setShowPastForm(true)}
            className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-lime-400 active:bg-zinc-800"
          >
            + Add Past Workout
          </button>
        )}
        {showPastForm && (
          <PastWorkoutForm
            onSubmit={handleLogPast}
            onCancel={() => setShowPastForm(false)}
            availableTags={availableTags}
          />
        )}
      </div>

      <div className="mt-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Session Log</p>
        {sessionsInRange.length === 0 && (
          <p className="py-10 text-center text-sm text-zinc-600">
            No workouts in this timeline.
          </p>
        )}
        {sessionsInRange.map((workout) => (
          <SessionRow
            key={workout.id}
            workout={workout}
            availableTags={availableTags}
            expanded={expandedId === workout.id}
            onToggle={() => handleToggle(workout.id)}
            onUpdate={(patch) => updateWorkout(workout.id, patch)}
            onDelete={() => handleDelete(workout)}
          />
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <ProfileSection />
        <BackupSection />
      </div>
    </div>
  )
}
