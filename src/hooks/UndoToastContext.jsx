import { createContext, useCallback, useContext, useRef, useState } from 'react'

const UndoToastContext = createContext(null)

const AUTO_DISMISS_MS = 5000

export function UndoToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const dismiss = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setToast(null)
  }, [])

  const showUndo = useCallback(
    (message, onUndo) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      setToast({ message, onUndo })
      timerRef.current = setTimeout(dismiss, AUTO_DISMISS_MS)
    },
    [dismiss],
  )

  const handleUndo = useCallback(() => {
    toast?.onUndo?.()
    dismiss()
  }, [toast, dismiss])

  // Plain informational toast (e.g. "New PR!") — no Undo button since there's nothing to undo.
  const showToast = useCallback(
    (message) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      setToast({ message, onUndo: null })
      timerRef.current = setTimeout(dismiss, AUTO_DISMISS_MS)
    },
    [dismiss],
  )

  return (
    <UndoToastContext.Provider value={{ showUndo, showToast }}>
      {children}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-zinc-800/95 px-4 py-3 text-sm text-zinc-100 shadow-lg shadow-black/40 ring-1 ring-white/10 backdrop-blur">
            <span>{toast.message}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={handleUndo}
                className="font-semibold text-lime-400 active:text-lime-300"
              >
                Undo
              </button>
            )}
          </div>
        </div>
      )}
    </UndoToastContext.Provider>
  )
}

export function useUndoToast() {
  const ctx = useContext(UndoToastContext)
  if (!ctx) throw new Error('useUndoToast must be used within UndoToastProvider')
  return ctx
}
