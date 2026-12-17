import { STORAGE_KEYS, readStorage, writeStorage } from './storageService';

const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function buildApiUrl(path) {
  if (/^https?:\/\//i.test(path) || !API_BASE_URL) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function getClientId() {
  let id = readStorage(STORAGE_KEYS.CLIENT_ID, null);
  if (!id) {
    id = `client-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    writeStorage(STORAGE_KEYS.CLIENT_ID, id);
  }
  return id;
}

export function getAuthToken() {
  return readStorage(STORAGE_KEYS.TOKEN, null);
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, isFormData = false } = options;
  const token = getAuthToken();
  const finalHeaders = {
    'X-Client-Id': getClientId(),
    ...headers,
  };

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }
  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildApiUrl(path), {
    method,
    headers: finalHeaders,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || data.message || `HTTP_${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}
