import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from './storageService';
import { apiRequest } from './apiClient';

function createSession(user) {
  return user;
}

export const authService = {
  getCurrentUser() {
    const session = readStorage(STORAGE_KEYS.SESSION, null);
    const token = readStorage(STORAGE_KEYS.TOKEN, null);
    if (!session || !session.id || !token) return null;
    return session;
  },

  async fetchMe() {
    const token = readStorage(STORAGE_KEYS.TOKEN, null);
    if (!token) return null;
    try {
      const data = await apiRequest('/api/auth/me');
      if (data.user) {
        writeStorage(STORAGE_KEYS.SESSION, data.user);
        return data.user;
      }
    } catch {
      removeStorage(STORAGE_KEYS.SESSION);
      removeStorage(STORAGE_KEYS.TOKEN);
    }
    return null;
  },

  async login({ email, password }) {
    const data = await apiRequest('/api/auth/signin', {
      method: 'POST',
      body: { email, password },
    });
    const user = data.user;
    writeStorage(STORAGE_KEYS.TOKEN, data.token);
    writeStorage(STORAGE_KEYS.SESSION, user);
    return createSession(user);
  },

  async register({ name, email, phone, password }) {
    const data = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { name, email, phone, password },
    });
    const user = data.user;
    writeStorage(STORAGE_KEYS.TOKEN, data.token);
    writeStorage(STORAGE_KEYS.SESSION, user);
    return createSession(user);
  },

  async logout() {
    const token = readStorage(STORAGE_KEYS.TOKEN, null);
    removeStorage(STORAGE_KEYS.SESSION);
    removeStorage(STORAGE_KEYS.TOKEN);
    try {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // Local cleanup must still happen if the API is offline or the token expired.
    }
  },
};
