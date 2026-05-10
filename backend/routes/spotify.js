import { Router } from 'express';
import { getPlaylists, getPlaylistTracks } from '../controllers/spotifyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// All routes below require a valid session with a Spotify access token
router.get('/playlists', requireAuth, getPlaylists);
router.get('/playlists/:id/tracks', requireAuth, getPlaylistTracks);

export default router;
