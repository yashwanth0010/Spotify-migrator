# Spotify Playlist Migrator

A full-stack app that lets you log in with Spotify and browse all your playlists and their tracks.

---

## Project Structure

```
Spotify-migrator/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── spotifyController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── spotify.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── spotify-migrator-frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   ├── components/
    │   │   ├── Dashboard.jsx
    │   │   ├── ErrorMessage.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── PlaylistItem.jsx
    │   │   ├── Sidebar.jsx
    │   │   ├── TrackCard.jsx
    │   │   └── TrackList.jsx
    │   ├── store/
    │   │   ├── useAuthStore.js
    │   │   └── usePlaylistStore.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 1 — Spotify Developer Portal Setup

1. Go to https://developer.spotify.com/dashboard and log in.
2. Click **Create app**.
3. Fill in any name and description.
4. Under **Redirect URIs** add exactly: `http://localhost:3001/auth/callback`
5. Check **Web API** and save.
6. Open the app settings and copy your **Client ID** and **Client Secret**.

---

## 2 — Backend Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```
PORT=3001
CLIENT_ID=<your Spotify client id>
CLIENT_SECRET=<your Spotify client secret>
REDIRECT_URI=http://localhost:3001/auth/callback
SESSION_SECRET=<any long random string>
FRONTEND_URL=http://localhost:5173
```

---

## 3 — Frontend Environment Variables

```bash
cd spotify-migrator-frontend
cp .env.example .env
```

`spotify-migrator-frontend/.env` should contain:

```
VITE_API_URL=http://localhost:3001
```

---

## 4 — Run Locally

**Terminal 1 — Backend**

```bash
cd backend
npm install
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd spotify-migrator-frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Authentication Flow

1. User clicks **Login with Spotify** → frontend sends browser to `http://localhost:3001/auth/login`.
2. Backend generates a CSRF state, stores it in the session, and redirects to Spotify.
3. User approves → Spotify redirects to `http://localhost:3001/auth/callback?code=...&state=...`.
4. Backend validates state, exchanges code for tokens, stores them in the server session.
5. Backend redirects browser to `http://localhost:5173/dashboard`.
6. Frontend calls `/api/playlists` and `/api/playlists/:id/tracks`; backend proxies to Spotify using the session token.
7. The access token is **never** sent to the browser.

---

## Common Issues

| Problem | Fix |
|---|---|
| `CORS error` | Confirm `FRONTEND_URL=http://localhost:5173` in backend `.env` and that Vite runs on port 5173 |
| `401 on /auth/me` right after login | Session cookie is not being sent — ensure `withCredentials: true` is set in `src/api/axios.js` and that the backend CORS config has `credentials: true` |
| `redirect_uri_mismatch` from Spotify | The Redirect URI in the Spotify Developer Dashboard must be exactly `http://localhost:3001/auth/callback` |
| `Missing required env variable` on backend start | Copy `.env.example` to `.env` and fill in all values |
| Blank screen on `/dashboard` | Check the browser console for network errors; make sure both servers are running |
