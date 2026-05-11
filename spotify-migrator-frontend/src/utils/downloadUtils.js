import * as XLSX from 'xlsx';
import api from '../api/axios.js';
import { API_PATHS } from '../constants/apiEndpoints.js';

const fetchPlaylistTracks = async (playlistId) => {
  const res = await api.get(API_PATHS.PLAYLIST_ITEMS(playlistId));
  return res.data.tracks;
};

const toMinSec = (ms) => {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const sanitizeFilename = (name) => name.replace(/[^a-z0-9_\-]/gi, '_');

const toRows = (tracks) =>
  tracks.map((track, i) => ({
    '#': i + 1,
    'Track Name': track?.name ?? '',
    'Artist(s)': track?.artists?.map((a) => a.name).join(', ') ?? '',
    'Album': track?.album?.name ?? '',
    'Duration': toMinSec(track?.duration_ms ?? 0),
    'Duration (ms)': track?.duration_ms ?? 0,
    'Spotify URL': track?.external_urls?.spotify ?? '',
  }));

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

const downloadJSON = (rows, filename) => {
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${filename}.json`);
};

const downloadCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${filename}.csv`);
};

const downloadExcel = (rows, filename) => {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Tracks');
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const EXPORT_FORMATS = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
  { value: 'excel', label: 'Excel (.xlsx)' },
];

export const downloadPlaylistDetails = async (playlist, format) => {
  const tracks = await fetchPlaylistTracks(playlist.id);
  const rows = toRows(tracks);
  const filename = sanitizeFilename(playlist.name) + '_tracks';

  switch (format) {
    case 'json':
      downloadJSON(rows, filename);
      break;
    case 'csv':
      downloadCSV(rows, filename);
      break;
    case 'excel':
      downloadExcel(rows, filename);
      break;
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
};
