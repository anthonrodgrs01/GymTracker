import { authHeaders } from './googleAuth'

// Returns total steps for the local calendar day containing `dateMs` (defaults to now),
// via the Google Fit REST aggregate endpoint.
export async function fetchStepsForDay(dateMs = Date.now()) {
  const start = new Date(dateMs)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000)

  const res = await fetch('https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate', {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      aggregateBy: [{ dataTypeName: 'com.google.step_count.delta' }],
      bucketByTime: { durationMillis: 24 * 60 * 60 * 1000 },
      startTimeMillis: start.getTime(),
      endTimeMillis: end.getTime(),
    }),
  })
  if (!res.ok) throw new Error('Could not reach Google Fit.')
  const data = await res.json()

  let total = 0
  for (const bucket of data.bucket ?? []) {
    for (const dataset of bucket.dataset ?? []) {
      for (const point of dataset.point ?? []) {
        for (const value of point.value ?? []) {
          total += value.intVal ?? 0
        }
      }
    }
  }
  return total
}
