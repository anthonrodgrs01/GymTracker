import { useAppData } from '../hooks/AppDataContext'
import { useElapsedSeconds } from '../hooks/useElapsedSeconds'
import { formatClock } from '../lib/time'

export function LiveTimerPill({ onTap }) {
  const { activeWorkout } = useAppData()
  const elapsed = useElapsedSeconds(activeWorkout?.startTime ?? null)

  if (!activeWorkout) return null

  return (
    <button
      type="button"
      onClick={onTap}
      className="sticky top-0 z-30 flex w-full items-center justify-center gap-2 bg-lime-500 px-4 py-2 text-sm font-semibold text-zinc-950"
      style={{ paddingTop: 'calc(0.5rem + env(safe-area-inset-top))' }}
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-zinc-950" />
      Workout in progress · {formatClock(elapsed)}
    </button>
  )
}
