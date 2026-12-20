import express from 'express';
import cors from 'cors';
import session from 'express-session';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import spotifyRoutes from './routes/spotify.js';
import downloadRoutes from './routes/download.js';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const spotifyLoginEnabled = process.env.SPOTIFY_LOGIN_ENABLED !== 'false';

// Fail fast if any required environment variable is missing
const REQUIRED_ENV = ['PORT', 'FRONTEND_URL'];
if (spotifyLoginEnabled) {
  REQUIRED_ENV.push('CLIENT_ID', 'CLIENT_SECRET', 'REDIRECT_URI', 'SESSION_SECRET');
}
for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`[server] Missing required env variable: ${key}`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

if (isProduction) {
  // In Compose, Caddy is the only public-facing reverse proxy.
  app.set('trust proxy', 1);
}

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  })
);

app.get('/health', (req, res) => res.sendStatus(200));

if (spotifyLoginEnabled) {
  app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60, // 1 hour
      },
    })
  );
  app.use('/auth', authRoutes);
} else {
  // Version 1 deploys the guest download flow without creating sessions.
  app.get('/auth/me', (req, res) => res.status(401).json({ authenticated: false }));
}

app.use('/api', spotifyRoutes);
app.use('/song', downloadRoutes);

// Global error handler — catches anything passed via next(err)
app.use((err, req, res, next) => {
  console.error('[error]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[server] Running on http://0.0.0.0:${PORT}`);
});
