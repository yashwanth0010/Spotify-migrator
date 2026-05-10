import { Router } from 'express';
import { login, callback, logout, getMe } from '../controllers/authController.js';

const router = Router();

// Redirect user to Spotify's authorization page
router.get('/login', login);

// Spotify calls this after the user approves or denies access
router.get('/callback', callback);

// Destroy the server session and log the user out
router.get('/logout', logout);

// Returns the authenticated status of the current session
router.get('/me', getMe);

export default router;
