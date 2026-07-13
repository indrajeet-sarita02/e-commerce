import { en } from './en';
import { hi } from './hi';

export const languages = {
  en: { label: 'English', flag: '🇬🇧', dir: 'ltr' },
  hi: { label: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
} as const;

export type LanguageCode = keyof typeof languages;
export type TranslationKeys = typeof en;

const translations: Record<LanguageCode, TranslationKeys> = { en, hi };

export function getTranslations(lang: LanguageCode): TranslationKeys {
  return translations[lang] || translations.en;
}

export function getLangFromStorage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = localStorage.getItem('app-language');
    if (raw) {
      const parsed = JSON.parse(raw);
      const lang = parsed?.state?.lang || parsed;
      if (lang in translations) return lang as LanguageCode;
    }
  } catch {}
  return 'en';
}
