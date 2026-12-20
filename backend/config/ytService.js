import 'dotenv/config';

const API_KEY_PATTERN = /^[0-9a-fA-F]{64}$/;
const DEFAULT_BASE_URL = 'http://localhost:5287';
const apiKey = process.env.YT_SERVICE_API_KEY;

if (!apiKey || !API_KEY_PATTERN.test(apiKey)) {
  throw new Error('YT_SERVICE_API_KEY must be a 64-character hexadecimal key.');
}

const baseURL = new URL(process.env.YT_SERVICE_BASE_URL || DEFAULT_BASE_URL);
if (!['http:', 'https:'].includes(baseURL.protocol) || baseURL.username || baseURL.password) {
  throw new Error('YT_SERVICE_BASE_URL must be a valid HTTP or HTTPS service URL.');
}

export const ytServiceConfig = Object.freeze({
  baseURL: baseURL.href,
  apiKey,
  downloadPath: '/api/YT/download',
});
