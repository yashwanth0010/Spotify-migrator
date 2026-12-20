import axios from 'axios';
import { ytServiceConfig } from '../config/ytService.js';

const client = axios.create({
  baseURL: ytServiceConfig.baseURL,
  headers: { Authorization: `Bearer ${ytServiceConfig.apiKey}` },
  maxRedirects: 0,
});

// Returns the upstream response, including a readable audio stream in response.data.
export function downloadAudio(query, { signal } = {}) {
  return client.get(ytServiceConfig.downloadPath, {
    params: { q: query },
    responseType: 'stream',
    signal,
  });
}
