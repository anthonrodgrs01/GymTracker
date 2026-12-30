import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAppData } from './AppDataContext'
import { useUndoToast } from './UndoToastContext'
import { serializeBackup } from '../lib/backup'
import { connectGoogle, disconnectGoogle, getConnectedEmail, isConnected } from '../lib/googleAuth'
import { downloadBackupFromDrive, uploadBackupToDrive } from '../lib/googleDrive'
import { fetchStepsForDay } from '../lib/googleFit'
import { dateInputValue } from '../lib/time'
import { loadJSON, saveJSON } from '../lib/storage'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const LAST_BACKUP_KEY = 'gym_drive_last_backup'
const EMAIL_KEY = 'gym_drive_email'
const AUTO_BACKUP_DEBOUNCE_MS = 4000

const DriveBackupContext = createContext(null)

// Mounted once at the app root (not just on the Stats screen) so the Gmail-linked backup
// stays current no matter which tab the user is on, and survives a reinstall on any device.
// Also doubles as the one Google connection Fit steps piggyback on.
export function DriveBackupProvider({ children }) {
  const appData = useAppData()
  const { showUndo } = useUndoToast()
  const [connected, setConnected] = useState(isConnected())
  const [status, setStatus] = useState('idle')
  const [lastBackupAt, setLastBackupAt] = useState(() => loadJSON(LAST_BACKUP_KEY, null))
  const [email, setEmail] = useState(() => loadJSON(EMAIL_KEY, null))
  const [error, setError] = useState(null)
  const [stepsStatus, setStepsStatus] = useState('idle')

  const configured = Boolean(CLIENT_ID)

  const appDataRef = useRef(appData)
  appDataRef.current = appData

  function snapshotLocalData() {
    const { workouts, prs, goals, activeWorkout, splits, exerciseLogs, profile, steps } =
      appDataRef.current
    return { workouts, prs, goals, activeWorkout, splits, exerciseLogs, profile, steps }
  }

  const silentBackup = useCallback(async () => {
    if (!isConnected()) return
    try {
      await uploadBackupToDrive(serializeBackup(appDataRef.current))
      const now = Date.now()
      setLastBackupAt(now)
      saveJSON(LAST_BACKUP_KEY, now)
    } catch {
      // Best-effort background sync (e.g. the hourly access token expired) — the next
      // explicit Back Up Now, or the next successful connect, will catch it back up.
    }
  }, [])

  // Debounced auto-backup whenever linked data actually changes, regardless of active tab.
  const debounceRef = useRef(null)
  useEffect(() => {
    if (!connected) return undefined
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(silentBackup, AUTO_BACKUP_DEBOUNCE_MS)
    return () => clearTimeout(debounceRef.current)
  }, [
    connected,
    silentBackup,
    appData.workouts,
    appData.prs,
    appData.goals,
    appData.splits,
    appData.exerciseLogs,
    appData.profile,
    appData.steps,
  ])

  const connect = useCallback(async () => {
    if (!configured) return
    setStatus('connecting')
    setError(null)
    try {
      await connectGoogle(CLIENT_ID)
      setConnected(true)

      const connectedEmail = await getConnectedEmail()
      setEmail(connectedEmail)
      saveJSON(EMAIL_KEY, connectedEmail)

      // The Gmail account is the link: pull down whatever's already stored for it (e.g. after
      // a reinstall), or seed Drive with what's on this device if this account has none yet.
      const remote = await downloadBackupFromDrive()
      if (remote) {
        const snapshot = snapshotLocalData()
        appDataRef.current.replaceAllData(remote)
        showUndo(
          connectedEmail ? `Synced from Google Drive (${connectedEmail})` : 'Synced from Google Drive',
          () => appDataRef.current.replaceAllData(snapshot),
        )
      } else {
        await uploadBackupToDrive(serializeBackup(appDataRef.current))
        const now = Date.now()
        setLastBackupAt(now)
        saveJSON(LAST_BACKUP_KEY, now)
      }
    } catch (err) {
      setError(err.message)
      setConnected(false)
    } finally {
      setStatus('idle')
    }
  }, [configured, showUndo])

  const disconnect = useCallback(() => {
    disconnectGoogle()
    setConnected(false)
    setEmail(null)
    saveJSON(EMAIL_KEY, null)
  }, [])

  const backupNow = useCallback(async () => {
    setStatus('backing-up')
    setError(null)
    try {
      if (!isConnected()) await connectGoogle(CLIENT_ID)
      await uploadBackupToDrive(serializeBackup(appDataRef.current))
      const now = Date.now()
      setLastBackupAt(now)
      saveJSON(LAST_BACKUP_KEY, now)
      setConnected(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setStatus('idle')
    }
  }, [])

  const restoreNow = useCallback(async () => {
    setStatus('restoring')
    setError(null)
    try {
      if (!isConnected()) await connectGoogle(CLIENT_ID)
      const data = await downloadBackupFromDrive()
      if (!data) {
        setError('No backup found on Drive yet — back up first.')
        return
      }
      const snapshot = snapshotLocalData()
      appDataRef.current.replaceAllData(data)
      setConnected(true)
      showUndo('Restored from Google Drive', () => appDataRef.current.replaceAllData(snapshot))
    } catch (err) {
      setError(err.message)
    } finally {
      setStatus('idle')
    }
  }, [showUndo])

  const syncStepsFromFit = useCallback(async () => {
    setStepsStatus('syncing')
    setError(null)
    try {
      if (!isConnected()) await connectGoogle(CLIENT_ID)
      const count = await fetchStepsForDay()
      appDataRef.current.setStepsForDate(dateInputValue(Date.now()), count, 'google_fit')
      setConnected(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setStepsStatus('idle')
    }
  }, [])

  const value = {
    configured,
    connected,
    status,
    error,
    lastBackupAt,
    email,
    connect,
    disconnect,
    backupNow,
    restoreNow,
    stepsStatus,
    syncStepsFromFit,
  }

  return <DriveBackupContext.Provider value={value}>{children}</DriveBackupContext.Provider>
}

export function useDriveBackup() {
  const ctx = useContext(DriveBackupContext)
  if (!ctx) throw new Error('useDriveBackup must be used within DriveBackupProvider')
  return ctx
}
