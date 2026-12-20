# Spotify Migrator

Spotify Migrator is a web application for downloading individual songs and music selected from Spotify playlists as MP3 files. It uses Spotify to list your playlists and track titles, then searches YouTube for the requested songs and prepares the audio using `yt-dlp`.

## Features

- Search for a song by name and download an MP3 without logging in.
- Spotify playlist browsing, track selection and individual MP3 downloads with progress and per-song error messages are implemented for future releases. Spotify login is disabled in the version 1 interface.

## Project structure

| Directory | Purpose |
| --- | --- |
| `spotify-migrator-frontend/` | React interface built with Vite, Tailwind CSS and Zustand. |
| `backend/` | Node.js and Express application for Spotify playlist requests and downloads. |
| `BackendService/BackendServiceYT/` | ASP.NET Core Web API that searches YouTube, converts audio to MP3 and returns the requested files. |

## Run locally

### 1. Prerequisites

Install the following tools before starting.

- Node.js 20 or newer and npm (Node.js 22 works with this project).
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0).
- [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) and [FFmpeg](https://ffmpeg.org/download.html). Make them available on your PATH.
- A Spotify developer application with access to the Web API.

### 2. Configure Spotify

Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), create or select an app, and retrieve its Client ID and Client Secret. Register the following redirect URI in the app settings.

```text
http://127.0.0.1:3001/auth/callback
```

For a Spotify Personal-tier app, the owner needs a Premium account and additional users may need to be added under User Management. See [Spotify's app setup documentation](https://developer.spotify.com/personal/documentation/web-api/concepts/apps).

The project currently uses Spotify's legacy playlist tracks endpoint. New Personal-tier apps may require the updated playlist items endpoint for playlist browsing. See [Spotify's February 2026 Web API changelog](https://developer.spotify.com/personal/documentation/web-api/references/changes/february-2026).

### 3. Configure environment files

Run the following command twice to generate two separate 64-character hexadecimal values.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use the first value for `SESSION_SECRET` and the second for `YT_SERVICE_API_KEY`. Use the same `YT_SERVICE_API_KEY` value in both backend environment files.

Create `backend/.env` and fill in the placeholders.

```dotenv
PORT=3001
CLIENT_ID=your_spotify_client_id
CLIENT_SECRET=your_spotify_client_secret
REDIRECT_URI=http://127.0.0.1:3001/auth/callback
SESSION_SECRET=your_first_generated_value
FRONTEND_URL=http://127.0.0.1:5173
YT_SERVICE_BASE_URL=http://127.0.0.1:5287
YT_SERVICE_API_KEY=your_second_generated_value
```

Create `BackendService/BackendServiceYT/.env`.

```dotenv
YT_SERVICE_API_KEY=your_second_generated_value
YouTube__ExecutablePath=yt-dlp
YouTube__DownloadDirectory=/path/to/writable/audio-directory
```

Set `YouTube__DownloadDirectory` to a location on your machine where the service can write audio files. If `yt-dlp` is installed outside your PATH, set `YouTube__ExecutablePath` to its full executable path.

Create `spotify-migrator-frontend/.env`.

```dotenv
VITE_API_URL=http://127.0.0.1:3001
```

Keep real credentials in your local `.env` files and out of version control.

### 4. Start the three applications

Run each of the following commands in a separate terminal, starting from the repository root.

**Terminal 1 — .NET download service**

```bash
cd BackendService/BackendServiceYT
dotnet run --no-launch-profile --urls http://127.0.0.1:5287
```

**Terminal 2 — Node.js backend**

```bash
cd backend
npm ci
npm run dev
```

**Terminal 3 — React frontend**

```bash
cd spotify-migrator-frontend
npm ci
npm run dev
```

After all three applications start, open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser. Use this exact address so the browser origin matches `FRONTEND_URL` in the backend configuration. Restart the applications after changing their environment files.

## Deploy version 1 with Docker Compose on AWS EC2

The production Compose stack runs the public song download feature. Spotify login is disabled for version 1, so the deployment does not need Spotify application credentials or a session database.

### 1. Prepare the EC2 instance

- Install [Docker Engine and the Docker Compose plugin](https://docs.docker.com/engine/install/) on a supported Linux instance.
- Assign a public IP to the instance, preferably an Elastic IP.
- In the EC2 security group, allow inbound TCP port 80 from the intended clients. Restrict SSH to your administration IP. Allow the stack to reach the Internet for image builds and song downloads.
- Use an instance sized for concurrent audio conversion and sufficient free disk space. Monitor CPU, memory and disk use under actual traffic, especially the download service.

### 2. Configure the deployment

From the repository root on the server, create a local production environment file.

```bash
cp deploy.env.example .env.production
chmod 600 .env.production
openssl rand -hex 32
```

Edit `.env.production`. Set `EC2_PUBLIC_IP` to your EC2 public IPv4 address and paste the generated value into `YT_SERVICE_API_KEY`. Keep `.env.production` outside version control.

The three Docker images contain their own runtimes and dependencies. The .NET download image installs the checksum-verified upstream yt-dlp `2026.12.12` executable at `/usr/local/bin/yt-dlp`, FFmpeg, Python and Deno for YouTube JavaScript challenges. The audio directory is created at build time at `/home/yash/audioFiles` and mounted as a Docker-managed volume. You do not need to install Snap or create a user-specific audio directory on the EC2 host.

The Caddy frontend serves the production React build over HTTP and forwards API requests on the same public origin. Only the frontend publishes port 80 on the host. The two backend containers communicate over the Compose networks.

### 3. Build and start

```bash
docker compose --env-file .env.production up -d --build
docker compose --env-file .env.production ps
```

When the containers are healthy, open `http://<EC2_PUBLIC_IP>` in your browser and download a song. The proxy allows time for the download service to prepare the audio before sending the response.

### 4. Observe, update and stop

View service logs and health status as needed.

```bash
docker compose --env-file .env.production logs -f
docker compose --env-file .env.production ps
```

After updating the repository, rebuild and recreate the containers.

```bash
docker compose --env-file .env.production up -d --build
```

The upstream yt-dlp version and SHA-256 checksum, as well as the Deno version, are pinned in `BackendService/BackendServiceYT/Dockerfile`. When refreshing downloader dependencies, update the version and corresponding checksum from the [official release](https://github.com/yt-dlp/yt-dlp/releases) and rebuild the image. Adjust `DOWNLOAD_PIDS_LIMIT` in `.env.production` if traffic measurements indicate the downloader needs more process capacity.

To stop the deployment, use the following command. The audio volume persists across restarts and container recreation.

```bash
docker compose --env-file .env.production down
```

## Using the application

### Single song

1. Open the application and enter a song name in the download form on the login page.
2. Click the download button and wait for the MP3 to be prepared.
3. The browser saves the MP3 file using the song title.

### Playlist songs (when Spotify login is enabled)

1. Click **Login with Spotify** and grant the requested playlist permissions.
2. Choose one of your playlists from the dashboard.
3. Check the songs you want to download, or use **Select all**.
4. Click **Download MP3s** and wait for the downloads. Allow multiple downloads if prompted by your browser.

Each selected song produces a separate MP3 file. Progress and individual song failures are shown in the playlist view. Search results depend on the song title and YouTube availability.
