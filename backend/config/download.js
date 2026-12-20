export const MAX_SONG_QUERY_LENGTH = 200;
export const AUDIO_CONTENT_TYPE = 'audio/mpeg';
export const MAX_BULK_DOWNLOAD_TRACKS = 10_000;
// Allow a full playlist even if every title requires JSON Unicode escaping.
export const BULK_DOWNLOAD_BODY_LIMIT = '16mb';
export const BULK_DOWNLOAD_ROUTE = '/download/bulk';
export const BULK_DOWNLOAD_LINK_LIFETIME_MS = 24 * 60 * 60 * 1000;

// Leave room for the extension, even when the title contains multibyte characters.
const MAX_FILENAME_CHARACTERS = 60;

export function normalizeSongQuery(value) {
  if (typeof value !== 'string') return null;
  const query = value.trim();
  if (!query || query.length > MAX_SONG_QUERY_LENGTH) return null;
  return query;
}

export function songFilename(query) {
  const filename = Array.from(query.replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g, '_'))
    .slice(0, MAX_FILENAME_CHARACTERS)
    .join('')
    .replace(/[. ]+$/, '');
  const basename = filename || 'audio';
  const isReserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(basename);
  return `${isReserved ? '_' : ''}${basename}.mp3`;
}
