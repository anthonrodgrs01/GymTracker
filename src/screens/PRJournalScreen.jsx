import { useMemo, useState } from 'react'
import { TrashIcon } from '../components/icons'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { EXERCISES } from '../lib/constants'
import { formatDateLabel, formatTimeOfDay } from '../lib/time'

const CUSTOM_OPTION = '__custom__'

export function PRJournalScreen() {
  const { prs, addPR, deletePR, restorePR } = useAppData()
  const { showUndo } = useUndoToast()

  const [view, setView] = useState('best') // 'best' | 'log'
  const [exercise, setExercise] = useState(EXERCISES[0])
  const [customExercise, setCustomExercise] = useState('')
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')
  const [filter, setFilter] = useState('All')

  const isCustom = exercise === CUSTOM_OPTION
  const resolvedExercise = isCustom ? customExercise.trim() : exercise
  const isValid =
    resolvedExercise !== '' && weight !== '' && reps !== '' && Number(weight) > 0 && Number(reps) > 0

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    addPR({ exercise: resolvedExercise, weight: Number(weight), reps: Number(reps) })
    setWeight('')
    setReps('')
    if (isCustom) setCustomExercise('')
  }

  function handleDelete(pr) {
    deletePR(pr.id)
    showUndo(`Deleted ${pr.exercise}`, () => restorePR(pr))
  }

  const allExerciseNames = useMemo(
    () => [...new Set(prs.map((p) => p.exercise))].sort((a, b) => a.localeCompare(b)),
    [prs],
  )

  const bestPRs = useMemo(() => {
    const best = new Map()
    for (const pr of prs) {
      const current = best.get(pr.exercise)
      if (
        !current ||
        pr.weight > current.weight ||
        (pr.weight === current.weight && new Date(pr.date) > new Date(current.date))
      ) {
        best.set(pr.exercise, pr)
      }
    }
    return [...best.values()].sort((a, b) => b.weight - a.weight)
  }, [prs])

  const filteredLog = useMemo(
    () => (filter === 'All' ? prs : prs.filter((p) => p.exercise === filter)),
    [prs, filter],
  )

  return (
    <div className="flex flex-1 flex-col px-5 pb-8 pt-8">
      <h1 className="mb-4 text-sm font-medium uppercase tracking-wide text-zinc-500">
        PR Journal
      </h1>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-zinc-900 p-4">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Exercise
          <select
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
            className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
          >
            {EXERCISES.map((ex) => (
              <option key={ex} value={ex}>
                {ex}
              </option>
            ))}
            <option value={CUSTOM_OPTION}>Custom…</option>
          </select>
        </label>

        {isCustom && (
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            Custom exercise name
            <input
              type="text"
              placeholder="e.g. Trap Bar Deadlift"
              value={customExercise}
              onChange={(e) => setCustomExercise(e.target.value)}
              className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
            />
          </label>
        )}

        <div className="grid grid-cols-2 gap-3">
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
              className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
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
              className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={!isValid}
          className="w-full rounded-xl bg-lime-500 py-4 text-base font-bold text-zinc-950 disabled:opacity-40"
        >
          Log PR
        </button>
      </form>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-zinc-900 p-1">
        <button
          type="button"
          onClick={() => setView('best')}
          className={`rounded-lg py-2 text-xs font-semibold ${
            view === 'best' ? 'bg-lime-500 text-zinc-950' : 'text-zinc-400'
          }`}
        >
          Best PRs
        </button>
        <button
          type="button"
          onClick={() => setView('log')}
          className={`rounded-lg py-2 text-xs font-semibold ${
            view === 'log' ? 'bg-lime-500 text-zinc-950' : 'text-zinc-400'
          }`}
        >
          Log
        </button>
      </div>

      {view === 'best' ? (
        <ul className="mt-4 space-y-2">
          {bestPRs.length === 0 && (
            <li className="py-10 text-center text-sm text-zinc-600">No PRs logged yet.</li>
          )}
          {bestPRs.map((pr) => (
            <li key={pr.exercise} className="rounded-xl bg-zinc-900 px-4 py-3">
              <p className="font-semibold text-zinc-100">{pr.exercise}</p>
              <p className="text-lg font-bold text-lime-400">
                {pr.weight}kg × {pr.reps} reps
              </p>
              <p className="text-xs text-zinc-600">
                Achieved {formatDateLabel(new Date(pr.date).getTime())}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {['All', ...allExerciseNames].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  filter === f ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <ul className="mt-4 space-y-2">
            {filteredLog.length === 0 && (
              <li className="py-10 text-center text-sm text-zinc-600">No PRs logged yet.</li>
            )}
            {filteredLog.map((pr) => (
              <li
                key={pr.id}
                className="flex items-center justify-between rounded-xl bg-zinc-900 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-zinc-100">{pr.exercise}</p>
                  <p className="text-sm text-zinc-400">
                    {pr.weight}kg × {pr.reps} reps
                  </p>
                  <p className="text-xs text-zinc-600">
                    {formatDateLabel(new Date(pr.date).getTime())} ·{' '}
                    {formatTimeOfDay(new Date(pr.date).getTime())}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(pr)}
                  className="rounded-full p-2 text-zinc-500 active:bg-zinc-800 active:text-red-400"
                  aria-label={`Delete ${pr.exercise} PR`}
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
