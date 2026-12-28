import { useEffect, useRef, useState } from 'react'
import { TrashIcon } from './icons'
import { TagPills } from './TagPills'
import {
  combineDateAndTime,
  dateInputValue,
  formatDateLabel,
  formatHoursMinutes,
  formatTimeOfDay,
  timeInputValue,
} from '../lib/time'

const STEP_MS = 5 * 60 * 1000
const MIN_DURATION_MS = 60 * 1000

export function SessionRow({ workout, availableTags = [], expanded, onToggle, onUpdate, onDelete }) {
  const { startTime, endTime, durationSeconds } = workout
  const tags = workout.tags ?? []
  const rowRef = useRef(null)

  // Tapping outside the expanded drawer should collapse it instead of leaving it stuck open.
  useEffect(() => {
    if (!expanded) return undefined
    function handlePointerDown(e) {
      if (rowRef.current && !rowRef.current.contains(e.target)) {
        onToggle()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [expanded, onToggle])

  function toggleTag(tag) {
    const nextTags = tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]
    onUpdate({ tags: nextTags })
  }

  function nudgeStart(deltaMs) {
    const next = startTime + deltaMs
    if (next >= endTime - MIN_DURATION_MS) return
    onUpdate({ startTime: next, endTime })
  }

  function nudgeEnd(deltaMs) {
    const next = endTime + deltaMs
    if (next <= startTime + MIN_DURATION_MS) return
    onUpdate({ startTime, endTime: next })
  }

  function commitStart(newStart) {
    if (newStart == null || newStart >= endTime - MIN_DURATION_MS) return false
    onUpdate({ startTime: newStart, endTime })
    return true
  }

  function commitEnd(newEnd) {
    if (newEnd == null || newEnd <= startTime + MIN_DURATION_MS) return false
    onUpdate({ startTime, endTime: newEnd })
    return true
  }

  const canDecreaseStart = startTime - STEP_MS < endTime - MIN_DURATION_MS
  const canIncreaseStart = startTime + STEP_MS < endTime - MIN_DURATION_MS
  const canDecreaseEnd = endTime - STEP_MS > startTime + MIN_DURATION_MS
  const canIncreaseEnd = endTime + STEP_MS > startTime + MIN_DURATION_MS

  return (
    <div ref={rowRef} className="overflow-hidden rounded-xl bg-zinc-900">
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between px-4 py-3 text-left">
        <div>
          <p className="font-semibold text-zinc-100">{formatDateLabel(startTime)}</p>
          <p className="text-sm text-zinc-400">
            {formatTimeOfDay(startTime)} – {formatTimeOfDay(endTime)}
          </p>
          {tags.length > 0 && (
            <p className="mt-1 text-xs text-lime-400">{tags.join(', ')}</p>
          )}
        </div>
        <p className="font-mono text-sm font-semibold text-lime-400">
          {formatHoursMinutes(durationSeconds)}
        </p>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-white/5 px-4 py-4">
          <EditRow
            label="Start Time"
            epoch={startTime}
            onDecrease={() => nudgeStart(-STEP_MS)}
            onIncrease={() => nudgeStart(STEP_MS)}
            canDecrease={canDecreaseStart}
            canIncrease={canIncreaseStart}
            onCommitTime={commitStart}
          />
          <EditRow
            label="End Time"
            epoch={endTime}
            onDecrease={() => nudgeEnd(-STEP_MS)}
            onIncrease={() => nudgeEnd(STEP_MS)}
            canDecrease={canDecreaseEnd}
            canIncrease={canIncreaseEnd}
            onCommitTime={commitEnd}
          />

          <p className="text-center text-sm text-zinc-400">
            Duration: <span className="font-semibold text-zinc-100">{formatHoursMinutes(durationSeconds)}</span>
          </p>

          {availableTags.length > 0 && (
            <div className="space-y-1">
              <span className="text-xs text-zinc-500">Tags</span>
              <TagPills tags={availableTags} selected={tags} onToggle={toggleTag} />
            </div>
          )}

          <button
            type="button"
            onClick={onDelete}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/10 py-3 text-sm font-semibold text-red-400 active:bg-red-500/20"
          >
            <TrashIcon />
            Delete Session
          </button>
        </div>
      )}
    </div>
  )
}

function EditRow({ label, epoch, onDecrease, onIncrease, canDecrease, canIncrease, onCommitTime }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => timeInputValue(epoch))

  function startEditing() {
    setDraft(timeInputValue(epoch))
    setEditing(true)
  }

  function commit() {
    const newEpoch = combineDateAndTime(dateInputValue(epoch), draft)
    onCommitTime(newEpoch)
    setEditing(false)
  }

  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-zinc-500">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onDecrease}
          disabled={!canDecrease}
          className="rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 disabled:opacity-30"
        >
          -5m
        </button>
        {editing ? (
          <input
            type="time"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            className="w-24 rounded-md bg-zinc-800 px-1 py-1 text-center font-mono text-sm text-zinc-100"
          />
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="w-20 text-center font-mono text-sm text-zinc-100 underline decoration-zinc-600 decoration-dotted underline-offset-4"
          >
            {formatTimeOfDay(epoch)}
          </button>
        )}
        <button
          type="button"
          onClick={onIncrease}
          disabled={!canIncrease}
          className="rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 disabled:opacity-30"
        >
          +5m
        </button>
      </div>
    </div>
  )
}
