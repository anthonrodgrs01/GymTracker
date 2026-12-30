export function serializeBackup({
  workouts,
  prs,
  goals,
  activeWorkout,
  splits,
  exerciseLogs,
  profile,
  steps,
}) {
  return {
    version: 4,
    exportedAt: new Date().toISOString(),
    workouts,
    prs,
    goals,
    activeWorkout,
    splits,
    exerciseLogs,
    profile,
    steps,
  }
}

export function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function readFileAsJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result))
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file.'))
    reader.readAsText(file)
  })
}
