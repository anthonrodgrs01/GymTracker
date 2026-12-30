import { useState } from 'react'
import { useAppData } from '../hooks/AppDataContext'
import { useDriveBackup } from '../hooks/DriveBackupContext'
import { dateInputValue } from '../lib/time'

export function StepsSection() {
  const { steps, setStepsForDate } = useAppData()
  const drive = useDriveBackup()
  const today = dateInputValue(Date.now())
  const todayEntry = steps.find((s) => s.date === today)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => (todayEntry ? String(todayEntry.count) : ''))

  function startEditing() {
    setDraft(todayEntry ? String(todayEntry.count) : '')
    setEditing(true)
  }

  function commit() {
    const count = Number(draft)
    if (draft !== '' && Number.isFinite(count) && count >= 0) {
      setStepsForDate(today, Math.round(count), 'manual')
    }
    setEditing(false)
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Steps Today</p>
        {drive.configured && (
          <button
            type="button"
            onClick={drive.syncStepsFromFit}
            disabled={drive.stepsStatus === 'syncing'}
            className="text-xs font-semibold text-lime-400 disabled:opacity-50"
          >
            {drive.stepsStatus === 'syncing' ? 'Syncing…' : '🔄 Sync Google Fit'}
          </button>
        )}
      </div>

      {editing ? (
        <input
          type="number"
          inputMode="numeric"
          autoFocus
          min="0"
          placeholder="0"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          className="mt-1 w-full rounded-lg bg-zinc-800 px-3 py-2 text-2xl font-bold text-zinc-50"
        />
      ) : (
        <button type="button" onClick={startEditing} className="mt-1 block text-left">
          <span className="text-2xl font-bold text-zinc-50">
            {todayEntry ? todayEntry.count.toLocaleString() : '—'}
          </span>
          <span className="ml-2 text-xs text-zinc-500">
            {todayEntry?.source === 'google_fit' ? 'from Google Fit' : todayEntry ? 'manual' : 'tap to add'}
          </span>
        </button>
      )}

      {drive.error && <p className="mt-1 text-xs text-red-400">{drive.error}</p>}
    </div>
  )
}
