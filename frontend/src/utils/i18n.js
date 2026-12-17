import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uz from '../locales/uz.json';
import en from '../locales/en.json';

export const LANG_STORAGE_KEY = 'avtouz_lang';

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'uz' || saved === 'en') return saved;
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return 'uz';
};

const initialLang = getInitialLanguage();
if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLang;
}

i18n.use(initReactI18next).init({
  resources: {
    uz: { translation: uz },
    en: { translation: en },
  },
  lng: initialLang,
  fallbackLng: 'uz',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lng);
  } catch {
    // Ignore storage write errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
});

export default i18n;
