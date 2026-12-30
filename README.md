# Gym Tracker

Minimalist, mobile-first PWA for gym time tracking, consistency, PRs, and weekly goals. Local-first (data lives in `localStorage`), with optional Google-linked backup and step sync.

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

## Google account linking (optional)

The app works fully offline without this — it only enables the "Link Google Account" button on the Stats screen. Local Export/Import of a JSON backup file always works with no setup.

Linking your Google account does two things with one sign-in:
- **Drive backup**: your data (workouts, PRs, goals, splits, profile, steps) syncs to a single JSON file in your Drive, tied to that Gmail account. Reconnecting with the same account on any device (or after reinstalling) pulls it straight back — that's what makes the data survive an uninstall.
- **Google Fit steps**: a "Sync Google Fit" button on Home pulls today's step count.

To enable it, create your own OAuth Client ID (free, no credit card):

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project (or reuse one).
2. **APIs & Services → Library** — enable the **Google Drive API** and the **Fitness API**.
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

The app requests three scopes in one sign-in: `drive.file` (reads/writes only the single backup file it creates, not your whole Drive), `userinfo.email` (to show which account is linked), and `fitness.activity.read` (read-only step data).

### Known limitation

Google's access token expires after about an hour, and this is a backend-less static app, so it can't silently refresh it. Background Drive sync and Fit step sync just go quiet until you reopen the app (which re-prompts) or tap an explicit action and get a clear error — not a data-loss risk, just a "stops syncing silently" one.
