import { useCallback, useState } from 'react'
import { useAppData } from './AppDataContext'
import { useUndoToast } from './UndoToastContext'
import { serializeBackup } from '../lib/backup'
import {
  connectGoogleDrive,
  disconnectGoogleDrive,
  downloadBackupFromDrive,
  isDriveConnected,
  uploadBackupToDrive,
} from '../lib/googleDrive'
import { loadJSON, saveJSON } from '../lib/storage'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const LAST_BACKUP_KEY = 'gym_drive_last_backup'

export function useGoogleDriveBackup() {
  const appData = useAppData()
  const { showUndo } = useUndoToast()
  const [connected, setConnected] = useState(isDriveConnected())
  const [status, setStatus] = useState('idle')
  const [lastBackupAt, setLastBackupAt] = useState(() => loadJSON(LAST_BACKUP_KEY, null))
  const [error, setError] = useState(null)

  const configured = Boolean(CLIENT_ID)

  const connect = useCallback(async () => {
    if (!configured) return
    setStatus('connecting')
    setError(null)
    try {
      await connectGoogleDrive(CLIENT_ID)
      setConnected(true)
      setStatus('idle')
    } catch (err) {
      setError(err.message)
      setConnected(false)
      setStatus('idle')
    }
  }, [configured])

  const disconnect = useCallback(() => {
    disconnectGoogleDrive()
    setConnected(false)
  }, [])

  const backupNow = useCallback(async () => {
    setStatus('backing-up')
    setError(null)
    try {
      if (!isDriveConnected()) await connectGoogleDrive(CLIENT_ID)
      await uploadBackupToDrive(serializeBackup(appData))
      const now = Date.now()
      setLastBackupAt(now)
      saveJSON(LAST_BACKUP_KEY, now)
      setConnected(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setStatus('idle')
    }
  }, [appData])

  const restoreNow = useCallback(async () => {
    setStatus('restoring')
    setError(null)
    try {
      if (!isDriveConnected()) await connectGoogleDrive(CLIENT_ID)
      const data = await downloadBackupFromDrive()
      if (!data) {
        setError('No backup found on Drive yet — back up first.')
        return
      }
      const snapshot = {
        workouts: appData.workouts,
        prs: appData.prs,
        goals: appData.goals,
        activeWorkout: appData.activeWorkout,
        splits: appData.splits,
        exerciseLogs: appData.exerciseLogs,
      }
      appData.replaceAllData(data)
      setConnected(true)
      showUndo('Restored from Google Drive', () => appData.replaceAllData(snapshot))
    } catch (err) {
      setError(err.message)
    } finally {
      setStatus('idle')
    }
  }, [appData, showUndo])

  return {
    configured,
    connected,
    status,
    error,
    lastBackupAt,
    connect,
    disconnect,
    backupNow,
    restoreNow,
  }
}
