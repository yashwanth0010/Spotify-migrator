# Spotify Migrator agent instructions

## Project architecture

| Application | Stack | Responsibility |
| --- | --- | --- |
| `spotify-migrator-frontend/` | React, Vite, Tailwind CSS, Zustand | Login page, playlist browsing, track selection and browser downloads. |
| `backend/` | Node.js, Express, Axios, JavaScript ES modules | Spotify OAuth and server-side sessions, Spotify API requests, download validation and streaming. |
| `BackendService/BackendServiceYT/` | ASP.NET Core Web API, .NET 10 | YouTube search, audio conversion and MP3 delivery using yt-dlp. |

The frontend communicates with the Node backend. The Node backend handles Spotify requests and communicates with BackendServiceYT through its service client.

## Routes and expected behavior

| Backend route | Behavior |
| --- | --- |
| `GET /auth/login`, `/auth/callback`, `/auth/me`, `/auth/logout` | Spotify login, callback, session status and logout. |
| `GET /api/playlists` | List the signed-in user's playlists. |
| `GET /api/playlists/:id/tracks` | Fetch the selected playlist's tracks, including pagination. |
| `GET /song/download?q=...` | Public single-song MP3 download, available without Spotify login. |
| `POST /song/download/bulk` | Validate the selected song titles (`{ "titles": [...] }`) and return `{ "downloadUrls": [...] }`. Requires a Spotify session. |
| `GET /song/download/bulk/:token` | Validate the session-bound signed download URL and stream one MP3. Requires a Spotify session. |

BackendServiceYT exposes `GET /api/YT/date`, `GET /api/YT/search?q=...`, `POST /api/YT/local?q=...` and `GET /api/YT/download?q=...`. All service endpoints require the configured machine credential. The browser download action serves `audio/mpeg` with a temporary MP3 file that is deleted when its stream closes. The local download action retains the file on disk.

The playlist UI must retain the ability to select individual rows or all rows. Send the complete selection of song titles in one bulk request, preserve duplicate titles and download the returned URLs sequentially as individual MP3 files. Retain progress, cancellation and per-song error handling.

## Implementation standards

- Follow the existing separation of concerns. In Node, define routes in `routes/`, HTTP handlers in `controllers/`, reusable external API and domain logic in `services/`, configuration in `config/` and authentication middleware in `middleware/`.
- Reuse `backend/services/ytServiceClient.js` for BackendServiceYT requests, `backend/controllers/downloadController.js` for the shared MP3 streaming flow, and `backend/config/download.js` for download routes, limits, filename generation and validation. Keep service configuration in `backend/config/ytService.js`.
- In .NET, keep controller actions focused on HTTP concerns, use injected interfaces in `Services/`, and put service implementations in `Services/Implementations/`. Use typed configuration in `Configuration/` and authentication types in `Authentication/`. Keep query length validation aligned with `Models/MusicName.cs`, the Node backend and frontend.
- Use the React/Vite entry points `src/main.jsx` and `src/App.jsx`. Reuse `src/api/axios.js` for credentialed backend requests and `src/api/download.js` for MP3 downloads. Keep shared authentication and playlist state in the existing Zustand stores and component-specific state in React components.
- Prefer named constants, environment configuration and reusable helpers to repeated literals and duplicate logic. Preserve current API contracts unless a task explicitly changes them. Use descriptive names, readable asynchronous code and the existing formatting conventions.
- Validate inputs before external API calls or starting processes. Keep yt-dlp arguments separate through `ProcessStartInfo.ArgumentList`. Preserve unique temporary filenames, stream cleanup, cancellation on disconnect and sanitized browser attachment names. Return safe error messages to the browser and keep diagnostic details server-side.
- Preserve the public single-download route, Spotify session checks for playlist and bulk routes, and the fallback authorization policy in BackendServiceYT. The shared `YT_SERVICE_API_KEY` is a 64-character hexadecimal value used only by the two server applications. Keep it out of frontend configuration, URLs, client responses and logs. Retain constant-time key and signed-link validation.
- Keep the existing Spotify OAuth state check, server-side token storage and refresh behavior. Signed bulk download URLs are session-bound and expire after 24 hours, and their requests still require an active session. Do not expose Spotify access tokens, refresh tokens or service credentials to the browser.
- Scope edits to the requested change. Inspect the relevant source and configuration, preserve existing user changes, and reuse dependencies already present when they meet the requirement.

## Local development

Use a supported Node.js version for the existing Vite and Express dependencies, the .NET 10 SDK, yt-dlp, FFmpeg and a Spotify developer application. Run each application from its own directory.

| Directory | Commands |
| --- | --- |
| `BackendService/BackendServiceYT/` | `dotnet restore`, then `dotnet run --launch-profile http` |
| `backend/` | `npm ci`, then `npm run dev` or `npm start` |
| `spotify-migrator-frontend/` | `npm ci`, then `npm run dev` |

Use `http://127.0.0.1:5173` in the browser and `http://127.0.0.1:3001` for the Node backend. `FRONTEND_URL` must match the browser origin exactly for CORS and credentialed requests. `localhost` and `127.0.0.1` are different browser origins.

- `backend/.env` uses `PORT`, `CLIENT_ID`, `CLIENT_SECRET`, `REDIRECT_URI`, `SESSION_SECRET`, `FRONTEND_URL`, `YT_SERVICE_API_KEY` and `YT_SERVICE_BASE_URL`. The Spotify application must have the exact callback URI configured, such as `http://127.0.0.1:3001/auth/callback`. The default BackendServiceYT base URL is `http://localhost:5287`.
- `BackendService/BackendServiceYT/.env` uses the same `YT_SERVICE_API_KEY`. `YouTube__ExecutablePath` and `YouTube__DownloadDirectory` override the default yt-dlp executable (`/snap/bin/yt-dlp`) and audio directory (`/home/yash/audioFiles`). `DotNetEnv.Env.Load()` must run before `WebApplication.CreateBuilder(args)` so the environment is available during configuration initialization.
- `spotify-migrator-frontend/.env` uses `VITE_API_URL=http://127.0.0.1:3001`.
- Use placeholders in committed configuration examples. Keep real credentials in ignored `.env` files or the runtime environment, and avoid printing their values in tool output or logs.

## Verification

- Build the .NET project with `dotnet build` and the frontend with `npm run build` in their respective directories. Check Node changes with `node --check` for the affected JavaScript files and exercise affected routes. The current Node and Vite package scripts do not define a test command.
- For changes to downloads, verify valid and invalid queries, MP3 responses and filenames, cancellation and temporary file cleanup, and independent or duplicate songs in a bulk selection. Use an isolated audio fixture when external YouTube access is unavailable.
- For authentication changes, check valid, missing and invalid service keys, public download accessibility, authenticated playlist and bulk routes, and rejection of expired, modified or cross-session bulk links.
- Verify browser login, playlist loading, selection, single and bulk downloads, and multiple-download permissions when browser and external service access are available. Report which checks ran and which relied on fixtures.
