import { create } from 'zustand';
import { STORAGE_KEYS } from '../services/storageService';

const getSystemTheme = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const readSavedTheme = () => {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.THEME);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
};

const applyThemeToDocument = (preference, resolvedTheme) => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', preference || 'light dark');
  }
};

const initialPreference = readSavedTheme();
const initialResolved = initialPreference || getSystemTheme();
applyThemeToDocument(initialPreference, initialResolved);

export const useThemeStore = create((set, get) => ({
  preference: initialPreference,
  theme: initialResolved,

  toggleTheme: () => {
    const currentTheme = get().theme;
    const target = currentTheme === 'dark' ? 'light' : 'dark';
    const systemTheme = getSystemTheme();
    const nextPreference = target === systemTheme ? null : target;

    try {
      if (nextPreference) {
        localStorage.setItem(STORAGE_KEYS.THEME, nextPreference);
      } else {
        localStorage.removeItem(STORAGE_KEYS.THEME);
      }
    } catch {
      // Ignore storage errors while still applying theme in memory
    }

    applyThemeToDocument(nextPreference, target);
    set({ preference: nextPreference, theme: target });
  },

  syncFromSystemOrStorage: () => {
    const saved = readSavedTheme();
    const resolved = saved || getSystemTheme();
    applyThemeToDocument(saved, resolved);
    set({ preference: saved, theme: resolved });
  },
}));

if (typeof window !== 'undefined') {
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
  mq?.addEventListener?.('change', () => {
    const { preference, syncFromSystemOrStorage } = useThemeStore.getState();
    if (!preference) {
      syncFromSystemOrStorage();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.THEME) {
      useThemeStore.getState().syncFromSystemOrStorage();
    }
  });
}
