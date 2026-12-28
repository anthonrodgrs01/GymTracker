# Gym Tracker

Minimalist, mobile-first PWA for gym time tracking, consistency, PRs, and weekly goals. Local-first (data lives in `localStorage`), with optional Google Drive backup.

## Develop

```bash
npm install
npm run dev
```

## Deploy (GitHub Pages)

```bash
npm run deploy
```

Builds and publishes `dist/` to the `gh-pages` branch, served at `https://<your-username>.github.io/GymTracker/`.

## Google Drive backup (optional)

The app works fully offline without this — it only enables the "Connect Google Drive" button on the Stats screen. Local Export/Import of a JSON backup file always works with no setup.

To enable it, create your own OAuth Client ID (free, no credit card):

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project (or reuse one).
2. **APIs & Services → Library** — enable the **Google Drive API**.
3. **APIs & Services → OAuth consent screen** — choose **External**, fill in the required fields, and add your own Google account under **Test users** (while the app is unverified, only test users can sign in; you'll see an "unverified app" warning you click through — that's expected for personal/unpublished apps).
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID** — type **Web application**. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173` (for local dev)
   - `https://<your-username>.github.io` (for the hosted app — origin only, no path)
5. Copy the generated **Client ID**.
6. In the project folder, copy `.env.example` to `.env.local` and paste the Client ID:
   ```
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```
7. Rebuild/redeploy: `npm run deploy` (or `npm run dev` locally).

The app only requests the `drive.file` scope, which lets it read/write only the single backup file it creates — not your whole Drive.
