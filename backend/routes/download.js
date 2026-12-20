import { Router, json } from 'express';
import { createDownloadBatch, downloadBatchSong, downloadSong } from '../controllers/downloadController.js';
import { BULK_DOWNLOAD_ROUTE, BULK_DOWNLOAD_BODY_LIMIT } from '../config/download.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/download', downloadSong);
router.post(BULK_DOWNLOAD_ROUTE, requireAuth, json({ limit: BULK_DOWNLOAD_BODY_LIMIT }), createDownloadBatch);
router.get(`${BULK_DOWNLOAD_ROUTE}/:token`, requireAuth, downloadBatchSong);
export default router;
