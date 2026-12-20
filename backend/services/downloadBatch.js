import { createHmac, timingSafeEqual } from 'node:crypto';
import { BULK_DOWNLOAD_LINK_LIFETIME_MS } from '../config/download.js';

function sign(payload, sessionId) {
  return createHmac('sha256', process.env.SESSION_SECRET)
    .update(`playlist-download:${sessionId}:${payload}`)
    .digest('base64url');
}

// Each selected row gets a signed link that can only be used in its originating session.
export function createDownloadTokens(titles, sessionId) {
  const expiresAt = Date.now() + BULK_DOWNLOAD_LINK_LIFETIME_MS;
  return titles.map((title, index) => {
    const payload = Buffer.from(JSON.stringify({ title, index, expiresAt })).toString('base64url');
    return `${payload}.${sign(payload, sessionId)}`;
  });
}

export function readDownloadToken(token, sessionId) {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  const expected = Buffer.from(sign(payload, sessionId));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  try {
    const { title, expiresAt } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof title === 'string' && expiresAt > Date.now() ? title : null;
  } catch {
    return null;
  }
}
