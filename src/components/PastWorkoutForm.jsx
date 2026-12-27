import { useState } from 'react'
import { DURATION_PRESETS_MIN } from '../lib/constants'
import { combineDateAndTime, formatHoursMinutes, timeInputValue, todayDateInputValue } from '../lib/time'
import { TagPills } from './TagPills'

export function PastWorkoutForm({ onSubmit, onCancel, availableTags = [] }) {
  const [date, setDate] = useState(todayDateInputValue())
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [tags, setTags] = useState([])

  const startEpoch = combineDateAndTime(date, startTime)
  const endEpoch = combineDateAndTime(date, endTime)
  const durationSeconds = startEpoch && endEpoch ? (endEpoch - startEpoch) / 1000 : null
  const isValid = durationSeconds != null && durationSeconds >= 60

  function applyPreset(minutes) {
    // If Start hasn't been set yet, default it to now so the preset still does something useful.
    const effectiveStart = startTime || timeInputValue(Date.now())
    if (!startTime) setStartTime(effectiveStart)
    const base = combineDateAndTime(date, effectiveStart)
    const end = new Date(base + minutes * 60 * 1000)
    setEndTime(
      `${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`,
    )
  }

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    onSubmit({ startTime: startEpoch, endTime: endEpoch, tags })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-zinc-900 p-4">
      <div className="grid grid-cols-3 gap-2">
        <label className="col-span-1 flex flex-col gap-1 text-xs text-zinc-400">
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-2 text-sm text-zinc-100"
          />
        </label>
        <label className="col-span-1 flex flex-col gap-1 text-xs text-zinc-400">
          Start
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-2 text-sm text-zinc-100"
          />
        </label>
        <label className="col-span-1 flex flex-col gap-1 text-xs text-zinc-400">
          End
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="rounded-lg bg-zinc-800 px-2 py-2 text-sm text-zinc-100"
          />
        </label>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-500">Quick duration:</span>
        {DURATION_PRESETS_MIN.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => applyPreset(m)}
            className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200 active:bg-zinc-700"
          >
            {m}m
          </button>
        ))}
      </div>

      {availableTags.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-zinc-500">Tags</span>
          <TagPills tags={availableTags} selected={tags} onToggle={toggleTag} />
        </div>
      )}

      {durationSeconds != null && (
        <p className={`text-sm ${isValid ? 'text-zinc-300' : 'text-red-400'}`}>
          {isValid
            ? `Duration: ${formatHoursMinutes(durationSeconds)}`
            : 'End time must be after start time (min 1 minute).'}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl bg-zinc-800 py-3 text-sm font-medium text-zinc-300 active:bg-zinc-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!isValid}
          className="flex-1 rounded-xl bg-lime-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-40"
        >
          Save Workout
        </button>
      </div>
    </form>
  )
}
