import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type LanguageCode, getTranslations } from '@/lib/i18n';
import type { TranslationKeys } from '@/lib/i18n';

interface LanguageState {
  lang: LanguageCode;
  t: TranslationKeys;
  setLanguage: (lang: LanguageCode) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      lang: 'en',
      t: getTranslations('en'),
      setLanguage: (lang: LanguageCode) => {
        document.documentElement.lang = lang;
        set({ lang, t: getTranslations(lang) });
      },
    }),
    {
      name: 'app-language',
      partialize: (state) => ({ lang: state.lang }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.t = getTranslations(state.lang);
          document.documentElement.lang = state.lang;
        }
      },
    }
  )
);
