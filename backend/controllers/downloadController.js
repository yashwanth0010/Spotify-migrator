import { pipeline } from 'node:stream/promises';
import {
  AUDIO_CONTENT_TYPE,
  BULK_DOWNLOAD_ROUTE,
  MAX_BULK_DOWNLOAD_TRACKS,
  MAX_SONG_QUERY_LENGTH,
  normalizeSongQuery,
  songFilename,
} from '../config/download.js';
import { downloadAudio } from '../services/ytServiceClient.js';
import { createDownloadTokens, readDownloadToken } from '../services/downloadBatch.js';

// Reusable response streaming for both public and authenticated downloads.
export async function streamSong(res, query) {
  const abortController = new AbortController();
  const onClose = () => {
    if (!res.writableFinished) abortController.abort();
  };
  res.once('close', onClose);

  try {
    const response = await downloadAudio(query, { signal: abortController.signal });

    if (res.destroyed) {
      response.data.destroy();
      return;
    }

    const contentType = response.headers['content-type']?.split(';')[0].trim().toLowerCase();
    if (contentType !== AUDIO_CONTENT_TYPE) {
      response.data.destroy();
      throw new Error('Invalid audio response');
    }

    res.attachment(songFilename(query));
    res.type(AUDIO_CONTENT_TYPE);
    res.set('Cache-Control', 'no-store');
    if (response.headers['content-length']) {
      res.set('Content-Length', response.headers['content-length']);
    }

    await pipeline(response.data, res);
  } catch (error) {
    // Axios returns error bodies as streams when responseType is 'stream'.
    error.response?.data?.destroy?.();
    if (abortController.signal.aborted || res.destroyed) return;

    console.error('[download] Audio service request failed', error.response?.status ?? error.code ?? '');
    if (res.headersSent) {
      res.destroy();
    } else {
      res.removeHeader('Content-Disposition');
      res.removeHeader('Content-Length');
      res.status(502).json({ error: 'Unable to download this song. Please try again.' });
    }
  } finally {
    res.off('close', onClose);
  }
}

export async function downloadSong(req, res) {
  const query = normalizeSongQuery(req.query.q);
  if (!query) {
    return res.status(400).json({
      error: `Enter a song title between 1 and ${MAX_SONG_QUERY_LENGTH} characters.`,
    });
  }

  await streamSong(res, query);
}

export function createDownloadBatch(req, res) {
  const titles = req.body?.titles;
  if (!Array.isArray(titles) || titles.length === 0 || titles.length > MAX_BULK_DOWNLOAD_TRACKS) {
    return res.status(400).json({
      error: `Select between 1 and ${MAX_BULK_DOWNLOAD_TRACKS} songs to download.`,
    });
  }

  const queries = titles.map(normalizeSongQuery);
  const invalidIndex = queries.indexOf(null);
  if (invalidIndex !== -1) {
    return res.status(400).json({
      error: `Song ${invalidIndex + 1} must have a title between 1 and ${MAX_SONG_QUERY_LENGTH} characters.`,
    });
  }

  const downloadUrls = createDownloadTokens(queries, req.sessionID).map(
    (token) => `${req.baseUrl}${BULK_DOWNLOAD_ROUTE}/${token}`
  );
  res.set('Cache-Control', 'no-store').json({ downloadUrls });
}

export async function downloadBatchSong(req, res) {
  const query = readDownloadToken(req.params.token, req.sessionID);
  if (!query) {
    return res.status(404).json({ error: 'This download link is invalid or expired. Select your songs and try again.' });
  }

  await streamSong(res, query);
}
