import { Router } from 'express';
import { getSpotifyMe, getPlaylists, getPlaylistTracks } from '../controllers/spotifyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// All routes below require a valid session with a Spotify access token
router.get('/me', requireAuth, getSpotifyMe);
router.get('/playlists', requireAuth, getPlaylists);
router.get('/playlists/:id/items', requireAuth, getPlaylistTracks);

export default router;
