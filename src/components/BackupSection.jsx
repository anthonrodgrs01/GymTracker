import { useRef, useState } from 'react'
import { useAppData } from '../hooks/AppDataContext'
import { useDriveBackup } from '../hooks/DriveBackupContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { downloadJSON, readFileAsJSON, serializeBackup } from '../lib/backup'
import { dateInputValue } from '../lib/time'

export function BackupSection() {
  const appData = useAppData()
  const { showUndo } = useUndoToast()
  const drive = useDriveBackup()
  const fileInputRef = useRef(null)
  const [importError, setImportError] = useState(null)

  function handleExport() {
    const data = serializeBackup(appData)
    downloadJSON(data, `gym-tracker-backup-${dateInputValue(Date.now())}.json`)
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = await readFileAsJSON(file)
      const snapshot = {
        workouts: appData.workouts,
        prs: appData.prs,
        goals: appData.goals,
        activeWorkout: appData.activeWorkout,
        splits: appData.splits,
        exerciseLogs: appData.exerciseLogs,
        profile: appData.profile,
        steps: appData.steps,
      }
      appData.replaceAllData(data)
      setImportError(null)
      showUndo('Backup imported', () => appData.replaceAllData(snapshot))
    } catch {
      setImportError("Import failed — that file wasn't a valid backup.")
    }
  }

  return (
    <div className="space-y-3 rounded-2xl bg-zinc-900 p-4">
      <p className="text-xs uppercase tracking-wide text-zinc-500">Backup & Sync</p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="flex-1 rounded-lg bg-zinc-800 py-3 text-sm font-semibold text-zinc-200 active:bg-zinc-700"
        >
          Export Backup
        </button>
        <button
          type="button"
          onClick={handleImportClick}
          className="flex-1 rounded-lg bg-zinc-800 py-3 text-sm font-semibold text-zinc-200 active:bg-zinc-700"
        >
          Import Backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={handleImportFile}
        />
      </div>

      {importError && <p className="text-xs text-red-400">{importError}</p>}

      {drive.configured ? (
        <div className="space-y-2 border-t border-white/5 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-300">Google Drive</span>
            <span className="text-xs text-zinc-500">
              {drive.connected ? (drive.email ?? 'Connected') : 'Not connected'}
            </span>
          </div>

          {drive.connected && (
            <p className="text-xs text-zinc-600">
              Your data is linked to this Google account — reconnect with it on any device
              (or after reinstalling) to get it back.
            </p>
          )}

          {drive.lastBackupAt && (
            <p className="text-xs text-zinc-600">
              Last synced: {new Date(drive.lastBackupAt).toLocaleString()}
            </p>
          )}

          {drive.error && <p className="text-xs text-red-400">{drive.error}</p>}

          {!drive.connected ? (
            <button
              type="button"
              onClick={drive.connect}
              disabled={drive.status === 'connecting'}
              className="w-full rounded-lg bg-lime-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
            >
              {drive.status === 'connecting' ? 'Connecting…' : 'Link Google Account'}
            </button>
          ) : (
            <>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={drive.backupNow}
                  disabled={drive.status === 'backing-up'}
                  className="flex-1 rounded-lg bg-lime-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
                >
                  {drive.status === 'backing-up' ? 'Backing up…' : 'Back Up Now'}
                </button>
                <button
                  type="button"
                  onClick={drive.restoreNow}
                  disabled={drive.status === 'restoring'}
                  className="flex-1 rounded-lg bg-zinc-800 py-3 text-sm font-semibold text-zinc-200 disabled:opacity-50"
                >
                  {drive.status === 'restoring' ? 'Restoring…' : 'Restore'}
                </button>
              </div>
              <button
                type="button"
                onClick={drive.disconnect}
                className="w-full text-center text-xs text-zinc-600 active:text-zinc-400"
              >
                Disconnect Google Drive
              </button>
            </>
          )}
        </div>
      ) : (
        <p className="text-xs text-zinc-600">
          Google Drive backup isn't configured for this deployment yet.
        </p>
      )}
    </div>
  )
}
