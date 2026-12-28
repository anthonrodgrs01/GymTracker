import { useMemo, useState } from 'react'
import { TrashIcon } from './icons'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { EXERCISE_GROUPS, EXERCISE_CATEGORIES } from '../lib/exercises'
import { formatTimeOfDay } from '../lib/time'

const CUSTOM_GROUP = 'Custom'

export function ExerciseLogForm({ workoutId }) {
  const { exerciseLogs, addExerciseLog, deleteExerciseLog, restoreExerciseLog } = useAppData()
  const { showToast, showUndo } = useUndoToast()

  const [group, setGroup] = useState(EXERCISE_GROUPS[0])
  const [exercise, setExercise] = useState(EXERCISE_CATEGORIES[EXERCISE_GROUPS[0]][0])
  const [customName, setCustomName] = useState('')
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')
  const [sets, setSets] = useState('')

  const resolvedExercise = group === CUSTOM_GROUP ? customName.trim() : exercise
  const isValid =
    resolvedExercise !== '' &&
    weight !== '' &&
    reps !== '' &&
    sets !== '' &&
    Number(weight) > 0 &&
    Number(reps) > 0 &&
    Number(sets) > 0

  function handleGroupChange(nextGroup) {
    setGroup(nextGroup)
    if (nextGroup !== CUSTOM_GROUP) setExercise(EXERCISE_CATEGORIES[nextGroup][0])
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    const { newPR } = addExerciseLog({
      workoutId,
      exercise: resolvedExercise,
      weight: Number(weight),
      reps: Number(reps),
      sets: Number(sets),
    })
    setWeight('')
    setReps('')
    setSets('')
    showToast(newPR ? `🎉 New PR — ${resolvedExercise} ${newPR.weight}kg` : `Logged ${resolvedExercise}`)
  }

  const sessionLogs = useMemo(
    () => exerciseLogs.filter((l) => l.workoutId === workoutId),
    [exerciseLogs, workoutId],
  )

  function handleDelete(log) {
    deleteExerciseLog(log.id)
    showUndo(`Removed ${log.exercise}`, () => restoreExerciseLog(log))
  }

  return (
    <div className="space-y-3 rounded-2xl bg-zinc-900 p-4">
      <p className="text-xs uppercase tracking-wide text-zinc-500">Log Exercise</p>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[...EXERCISE_GROUPS, CUSTOM_GROUP].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => handleGroupChange(g)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
              group === g ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {group === CUSTOM_GROUP ? (
        <input
          type="text"
          placeholder="Exercise name"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          className="w-full rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        />
      ) : (
        <select
          value={exercise}
          onChange={(e) => setExercise(e.target.value)}
          className="w-full rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        >
          {EXERCISE_CATEGORIES[group].map((ex) => (
            <option key={ex} value={ex}>
              {ex}
            </option>
          ))}
        </select>
      )}

      <div className="grid grid-cols-3 gap-2">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Weight (kg)
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.5"
            placeholder="0"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-3 text-base text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Reps
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            placeholder="0"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-3 text-base text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Sets
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            placeholder="0"
            value={sets}
            onChange={(e) => setSets(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-3 text-base text-zinc-100"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!isValid}
        className="w-full rounded-xl bg-lime-500 py-3 text-sm font-bold text-zinc-950 disabled:opacity-40"
      >
        Log Set
      </button>

      {sessionLogs.length > 0 && (
        <ul className="space-y-1 border-t border-white/5 pt-3">
          {sessionLogs.map((log) => (
            <li key={log.id} className="flex items-center justify-between text-sm">
              <div>
                <span className="text-zinc-100">{log.exercise}</span>{' '}
                <span className="text-zinc-500">
                  {log.weight}kg × {log.reps} × {log.sets} sets
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-600">{formatTimeOfDay(new Date(log.date).getTime())}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(log)}
                  className="rounded-full p-1.5 text-zinc-500 active:bg-zinc-800 active:text-red-400"
                  aria-label={`Remove ${log.exercise} entry`}
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
