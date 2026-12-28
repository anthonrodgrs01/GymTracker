import { useState } from 'react'
import { ChevronDown, TrashIcon } from '../components/icons'
import { TagPills } from '../components/TagPills'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { EXERCISE_CATEGORIES, EXERCISE_GROUPS } from '../lib/exercises'

export function SplitsScreen({ onStarted }) {
  const { splits, activeWorkout, startWorkout, addSplit, deleteSplit, restoreSplit } = useAppData()
  const { showUndo } = useUndoToast()
  const [expandedId, setExpandedId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  function handleStart(split) {
    startWorkout([split.tag])
    onStarted?.()
  }

  function handleDelete(split) {
    deleteSplit(split.id)
    setExpandedId(null)
    showUndo(`Deleted "${split.name}" split`, () => restoreSplit(split))
  }

  function handleAdd({ name, exerciseNames }) {
    addSplit({ name, tag: name, exerciseNames })
    setShowAddForm(false)
  }

  return (
    <div className="flex flex-1 flex-col px-5 pb-8 pt-8">
      <h1 className="mb-4 text-sm font-medium uppercase tracking-wide text-zinc-500">Splits</h1>

      <div className="space-y-2">
        {splits.map((split) => (
          <SplitCard
            key={split.id}
            split={split}
            expanded={expandedId === split.id}
            onToggle={() => setExpandedId((id) => (id === split.id ? null : split.id))}
            onStart={() => handleStart(split)}
            onDelete={() => handleDelete(split)}
            disableStart={Boolean(activeWorkout)}
          />
        ))}
      </div>

      <div className="mt-4">
        {!showAddForm ? (
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-lime-400 active:bg-zinc-800"
          >
            + Add Split
          </button>
        ) : (
          <AddSplitForm onSubmit={handleAdd} onCancel={() => setShowAddForm(false)} />
        )}
      </div>

      {activeWorkout && (
        <p className="mt-4 text-center text-xs text-zinc-600">
          A workout is already in progress — stop it on Home before starting another split.
        </p>
      )}
    </div>
  )
}

function SplitCard({ split, expanded, onToggle, onStart, onDelete, disableStart }) {
  return (
    <div className="overflow-hidden rounded-xl bg-zinc-900">
      <div className="flex items-center justify-between px-4 py-3">
        <button type="button" onClick={onToggle} className="flex flex-1 items-center gap-2 text-left">
          <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          <div>
            <p className="font-semibold text-zinc-100">{split.name}</p>
            <p className="text-xs text-zinc-500">{split.exerciseNames.length} exercises</p>
          </div>
        </button>
        <button
          type="button"
          onClick={onStart}
          disabled={disableStart}
          className="shrink-0 rounded-full bg-lime-500 px-4 py-2 text-xs font-bold text-zinc-950 disabled:opacity-40"
        >
          Start
        </button>
      </div>

      {expanded && (
        <div className="space-y-3 border-t border-white/5 px-4 py-4">
          <ul className="space-y-1">
            {split.exerciseNames.map((ex) => (
              <li key={ex} className="text-sm text-zinc-300">
                {ex}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onDelete}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/10 py-2.5 text-sm font-semibold text-red-400 active:bg-red-500/20"
          >
            <TrashIcon />
            Delete Split
          </button>
        </div>
      )}
    </div>
  )
}

function AddSplitForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState(EXERCISE_GROUPS[0])
  const [selected, setSelected] = useState([])
  const [customExercise, setCustomExercise] = useState('')

  function toggleExercise(ex) {
    setSelected((prev) => (prev.includes(ex) ? prev.filter((e) => e !== ex) : [...prev, ex]))
  }

  function addCustomExercise() {
    const trimmed = customExercise.trim()
    if (!trimmed || selected.includes(trimmed)) return
    setSelected((prev) => [...prev, trimmed])
    setCustomExercise('')
  }

  const isValid = name.trim() !== '' && selected.length > 0

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    onSubmit({ name: name.trim(), exerciseNames: selected })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-zinc-900 p-4">
      <label className="flex flex-col gap-1 text-xs text-zinc-400">
        Split name
        <input
          type="text"
          placeholder="e.g. Push Day"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        />
      </label>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {EXERCISE_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
              group === g ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <TagPills tags={EXERCISE_CATEGORIES[group]} selected={selected} onToggle={toggleExercise} />

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Custom exercise"
          value={customExercise}
          onChange={(e) => setCustomExercise(e.target.value)}
          className="flex-1 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100"
        />
        <button
          type="button"
          onClick={addCustomExercise}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-200 active:bg-zinc-700"
        >
          Add
        </button>
      </div>

      {selected.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-zinc-500">Selected ({selected.length})</span>
          <TagPills tags={selected} selected={selected} onToggle={toggleExercise} />
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg bg-zinc-800 py-3 text-sm font-medium text-zinc-300 active:bg-zinc-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!isValid}
          className="flex-1 rounded-lg bg-lime-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-40"
        >
          Save Split
        </button>
      </div>
    </form>
  )
}
