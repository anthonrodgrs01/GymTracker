const BACKUP_FILENAME = 'gym-tracker-backup.json'
const SCOPE = 'https://www.googleapis.com/auth/drive.file'

let tokenClient = null
let accessToken = null

function waitForGis() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve()
      return
    }
    const start = Date.now()
    const id = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        clearInterval(id)
        resolve()
      } else if (Date.now() - start > 10000) {
        clearInterval(id)
        reject(new Error('Google Sign-In script failed to load.'))
      }
    }, 100)
  })
}

export function isDriveConnected() {
  return Boolean(accessToken)
}

export async function connectGoogleDrive(clientId) {
  await waitForGis()
  return new Promise((resolve, reject) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error))
          return
        }
        accessToken = response.access_token
        resolve(accessToken)
      },
      error_callback: (err) => {
        reject(new Error(err?.message || 'Google sign-in was cancelled.'))
      },
    })
    tokenClient.requestAccessToken({ prompt: accessToken ? '' : 'consent' })
  })
}

export function disconnectGoogleDrive() {
  if (accessToken && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(accessToken, () => {})
  }
  accessToken = null
  tokenClient = null
}

function authHeaders() {
  if (!accessToken) throw new Error('Not connected to Google Drive.')
  return { Authorization: `Bearer ${accessToken}` }
}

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
