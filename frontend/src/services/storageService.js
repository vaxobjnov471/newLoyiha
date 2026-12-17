export const STORAGE_KEYS = {
  CARS: 'avtouz_cars',
  CARS_SEED_VERSION: 'avtouz_cars_seed_version',
  USERS: 'avtouz_users',
  SESSION: 'avtouz_session',
  TOKEN: 'avtouz_token',
  CLIENT_ID: 'avtouz_client_id',
  CONTACTS: 'avtouz_contact_messages',
  THEME: 'avtouz_theme',
  LANG: 'avtouz_lang',
  CART: 'avtouz_cart',
  FAVORITES: 'avtouz_favorites',
};

export function readStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}
