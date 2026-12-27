import { useMemo, useState } from 'react'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { MAX_GOALS } from '../lib/constants'
import { formatHoursMinutesFromMinutes } from '../lib/time'
import { computeGoalProgress } from '../lib/week'

export function GoalsSection() {
  const { goals, workouts, addGoal, updateGoalTarget, deleteGoal, restoreGoal } = useAppData()
  const { showUndo } = useUndoToast()
  const [showAddForm, setShowAddForm] = useState(false)
  const [expandedId, setExpandedId] = useState(null)

  const atCap = goals.length >= MAX_GOALS

  function handleAdd({ label, tag, targetMinutes }) {
    addGoal({ label, tag, targetMinutes })
    setShowAddForm(false)
  }

  function handleDelete(goal) {
    deleteGoal(goal.id)
    setExpandedId(null)
    showUndo(`Deleted goal "${goal.label}"`, () => restoreGoal(goal))
  }

  if (goals.length === 0 && !showAddForm) {
    return (
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Weekly Goals</p>
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-lime-400 active:bg-zinc-800"
        >
          + Add Goal
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Weekly Goals</p>
        <span className="text-xs text-zinc-600">{goals.length}/{MAX_GOALS} goals active</span>
      </div>

      <div className="space-y-2">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            workouts={workouts}
            expanded={expandedId === goal.id}
            onToggle={() => setExpandedId((id) => (id === goal.id ? null : goal.id))}
            onSaveTarget={(minutes) => updateGoalTarget(goal.id, minutes)}
            onDelete={() => handleDelete(goal)}
          />
        ))}
      </div>

      {!atCap && !showAddForm && (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-lime-400 active:bg-zinc-800"
        >
          + Add Goal
        </button>
      )}

      {showAddForm && <AddGoalForm onSubmit={handleAdd} onCancel={() => setShowAddForm(false)} />}
    </div>
  )
}

function GoalCard({ goal, workouts, expanded, onToggle, onSaveTarget, onDelete }) {
  const progress = useMemo(() => computeGoalProgress(workouts, goal), [workouts, goal])
  const pct = Math.min(100, Math.round((progress.currentMinutes / goal.targetMinutes) * 100))
  const [targetHours, setTargetHours] = useState(String(goal.targetMinutes / 60))

  function handleSave(e) {
    e.preventDefault()
    const hours = Number(targetHours)
    if (!(hours > 0)) return
    onSaveTarget(Math.round(hours * 60))
  }

  return (
    <div className="overflow-hidden rounded-xl bg-zinc-900">
      <button type="button" onClick={onToggle} className="w-full px-4 py-3 text-left">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-zinc-100">{goal.label}</p>
          {progress.streak > 0 && (
            <span className="text-xs font-semibold text-orange-400">
              🔥 {progress.streak} wk streak
            </span>
          )}
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-lime-500 transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          {formatHoursMinutesFromMinutes(Math.round(progress.currentMinutes))} /{' '}
          {formatHoursMinutesFromMinutes(goal.targetMinutes)}
        </p>
      </button>

      {expanded && (
        <form onSubmit={handleSave} className="space-y-3 border-t border-white/5 px-4 py-4">
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            Target hours / week
            <input
              type="number"
              inputMode="decimal"
              min="0.5"
              step="0.5"
              value={targetHours}
              onChange={(e) => setTargetHours(e.target.value)}
              className="rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onDelete}
              className="flex-1 rounded-lg bg-red-500/10 py-2.5 text-sm font-semibold text-red-400 active:bg-red-500/20"
            >
              Delete Goal
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-lime-500 py-2.5 text-sm font-semibold text-zinc-950 active:bg-lime-400"
            >
              Save Target
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function AddGoalForm({ onSubmit, onCancel }) {
  const [type, setType] = useState('overall')
  const [tagName, setTagName] = useState('')
  const [hours, setHours] = useState('')

  const trimmedTag = tagName.trim()
  const isValid = type === 'overall' ? Number(hours) > 0 : trimmedTag !== '' && Number(hours) > 0

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    const targetMinutes = Math.round(Number(hours) * 60)
    if (type === 'overall') {
      onSubmit({ label: 'Overall', tag: null, targetMinutes })
    } else {
      onSubmit({ label: trimmedTag, tag: trimmedTag, targetMinutes })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl bg-zinc-900 p-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setType('overall')}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            type === 'overall' ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
          }`}
        >
          Overall
        </button>
        <button
          type="button"
          onClick={() => setType('tag')}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            type === 'tag' ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
          }`}
        >
          Custom Tag
        </button>
      </div>

      {type === 'tag' && (
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Tag name
          <input
            type="text"
            placeholder="e.g. Back"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
          />
        </label>
      )}

      <label className="flex flex-col gap-1 text-xs text-zinc-400">
        Target hours / week
        <input
          type="number"
          inputMode="decimal"
          min="0.5"
          step="0.5"
          placeholder="8"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        />
      </label>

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
          Save
        </button>
      </div>
    </form>
  )
}
