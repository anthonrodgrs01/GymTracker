import { useEffect, useState } from 'react'

// Background-safe: always derives elapsed time from Date.now() - startTime,
// never from a counter, so it stays correct after the phone locks or the tab backgrounds.
export function useElapsedSeconds(startTime) {
  const [elapsed, setElapsed] = useState(() =>
    startTime ? Math.floor((Date.now() - startTime) / 1000) : 0,
  )

  useEffect(() => {
    if (!startTime) {
      setElapsed(0)
      return undefined
    }

    const tick = () => setElapsed(Math.floor((Date.now() - startTime) / 1000))
    tick()
    const id = setInterval(tick, 1000)

    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [startTime])

  return elapsed
}
