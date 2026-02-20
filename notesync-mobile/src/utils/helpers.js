import { Platform } from 'react-native';

/**
 * Base URL for API backend server
 */
const API_HOST = '192.168.0.5';
const DEFAULT_PORT = '5000';

export function getApiBaseUrl() {
  return `http://${API_HOST}:${DEFAULT_PORT}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleString();
}
