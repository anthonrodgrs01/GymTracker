export const MINUTE_MS = 60 * 1000

export function pad2(n) {
  return String(n).padStart(2, '0')
}

// Live elapsed timer display: HH:MM:SS
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${pad2(h)}:${pad2(m)}:${pad2(sec)}`
}

// Summary duration display: "12h 35m"
export function formatHoursMinutes(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.round((s % 3600) / 60)
  if (h === 0 && m === 0) return '0m'
  if (h === 0) return `${m}m`
  return `${h}h ${pad2(m)}m`
}

export function formatHoursMinutesFromMinutes(totalMinutes) {
  return formatHoursMinutes(totalMinutes * 60)
}

export function formatTimeOfDay(epochMs) {
  return new Date(epochMs).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatDateLabel(epochMs) {
  return new Date(epochMs).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateShort(epochMs) {
  return new Date(epochMs).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function todayDateInputValue() {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function dateInputValue(epochMs) {
  const d = new Date(epochMs)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function timeInputValue(epochMs) {
  const d = new Date(epochMs)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

// Combine a "YYYY-MM-DD" date string and "HH:MM" time string into epoch ms (local time).
export function combineDateAndTime(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null
  const [y, mo, d] = dateStr.split('-').map(Number)
  const [h, mi] = timeStr.split(':').map(Number)
  const dt = new Date(y, mo - 1, d, h, mi, 0, 0)
  return dt.getTime()
}

export function startOfDay(epochMs) {
  const d = new Date(epochMs)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function endOfDay(epochMs) {
  const d = new Date(epochMs)
  d.setHours(23, 59, 59, 999)
  return d.getTime()
}

export function startOfMonth(epochMs) {
  const d = new Date(epochMs)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function endOfMonth(epochMs) {
  const d = new Date(epochMs)
  d.setMonth(d.getMonth() + 1, 0)
  d.setHours(23, 59, 59, 999)
  return d.getTime()
}

export function startOfYear(epochMs) {
  const d = new Date(epochMs)
  d.setMonth(0, 1)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function endOfYear(epochMs) {
  const d = new Date(epochMs)
  d.setMonth(11, 31)
  d.setHours(23, 59, 59, 999)
  return d.getTime()
}
