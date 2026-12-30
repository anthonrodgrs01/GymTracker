import { authHeaders } from './googleAuth'

const BACKUP_FILENAME = 'gym-tracker-backup.json'

async function findBackupFile() {
  const params = new URLSearchParams({
    q: `name='${BACKUP_FILENAME}' and trashed=false`,
    spaces: 'drive',
    fields: 'files(id,modifiedTime)',
  })
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error('Could not reach Google Drive.')
  const data = await res.json()
  return data.files?.[0] ?? null
}

export async function uploadBackupToDrive(dataObj) {
  const existing = await findBackupFile()

  if (existing) {
    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=media`,
      {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(dataObj),
      },
    )
    if (!res.ok) throw new Error('Backup upload failed.')
    return res.json()
  }

  const boundary = 'gymtrackerbackup'
  const metadata = { name: BACKUP_FILENAME, mimeType: 'application/json' }
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(dataObj)}\r\n` +
    `--${boundary}--`

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!res.ok) throw new Error('Backup upload failed.')
  return res.json()
}

export async function downloadBackupFromDrive() {
  const existing = await findBackupFile()
  if (!existing) return null
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${existing.id}?alt=media`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error('Could not download backup from Drive.')
  return res.json()
}
