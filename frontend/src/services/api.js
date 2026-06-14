import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
});

export const fetchStats = () =>
  api.get('/logs/stats').then((r) => r.data);

export const fetchLatestLogs = () =>
  api.get('/logs/latest').then((r) => r.data);

export const fetchLogsByRange = (range, page = 1, limit = 100, level = '') => {
  const params = { range, page, limit };
  if (level && level !== 'ALL') params.level = level;
  return api.get('/logs', { params }).then((r) => r.data);
};

export const searchLogs = (q) =>
  api.get('/logs/search', { params: { q } }).then((r) => r.data);

export const filterLogs = (level) =>
  api.get('/logs/filter', { params: { level } }).then((r) => r.data);

export default api;