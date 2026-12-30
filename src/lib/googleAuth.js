// Shared Google OAuth connection. One access token, one set of scopes — Drive backup and
// Google Fit steps both read from this instead of each running their own sign-in.
const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/fitness.activity.read',
].join(' ')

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

export function isConnected() {
  return Boolean(accessToken)
}

export async function connectGoogle(clientId) {
  await waitForGis()
  return new Promise((resolve, reject) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPES,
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

export function disconnectGoogle() {
  if (accessToken && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(accessToken, () => {})
  }
  accessToken = null
  tokenClient = null
}

export function authHeaders() {
  if (!accessToken) throw new Error('Not connected to your Google account.')
  return { Authorization: `Bearer ${accessToken}` }
}

export async function getConnectedEmail() {
  if (!accessToken) return null
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: authHeaders(),
  })
  if (!res.ok) return null
  const data = await res.json()
  return data.email ?? null
}
