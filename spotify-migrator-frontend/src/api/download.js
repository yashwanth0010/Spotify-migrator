import api from './axios.js';

export const MAX_SONG_QUERY_LENGTH = 200;
const DOWNLOAD_PATH = '/song/download';
const BULK_DOWNLOAD_PATH = `${DOWNLOAD_PATH}/bulk`;
const OBJECT_URL_LIFETIME_MS = 1000;

function getFilename(contentDisposition) {
  const encoded = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      // Fall back to the regular filename parameter.
    }
  }
  return contentDisposition?.match(/filename="([^"]+)"/i)?.[1] || 'audio.mp3';
}

function saveDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);

  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), OBJECT_URL_LIFETIME_MS);
  }
}

// Both public and playlist downloads can save audio responses from the backend.
export async function downloadFile(path, options = {}) {
  let response;
  try {
    response = await api.get(path, { ...options, responseType: 'blob' });
  } catch (error) {
    if (error.code === 'ERR_CANCELED') throw error;
    const data = error.response?.data;
    let message;
    if (data instanceof Blob) {
      try {
        message = JSON.parse(await data.text()).error;
      } catch {
        // An upstream failure may have a non-JSON response.
      }
    }
    throw new Error(message || 'Unable to download this song. Please try again.', { cause: error });
  }

  saveDownload(response.data, getFilename(response.headers['content-disposition']));
}

export function downloadSong(query, { signal } = {}) {
  return downloadFile(DOWNLOAD_PATH, { params: { q: query.trim() }, signal });
}

// Validate the full selection before fetching any individual audio files.
export async function downloadPlaylistSongs(titles, { signal, onProgress } = {}) {
  const { data } = await api.post(BULK_DOWNLOAD_PATH, { titles }, { signal });

  const failures = [];
  for (const [index, path] of data.downloadUrls.entries()) {
    if (signal?.aborted) return;
    try {
      await downloadFile(path, { signal });
    } catch (error) {
      if (signal?.aborted) return;
      if (error.cause?.response?.status === 401) throw error;
      failures.push({ index, title: titles[index], message: error.message });
    }

    if (signal?.aborted) return;
    onProgress?.({ processed: index + 1, total: titles.length, failures: [...failures] });
  }
}
