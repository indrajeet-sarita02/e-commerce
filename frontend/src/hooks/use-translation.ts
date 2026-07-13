import { useLanguageStore } from '@/stores/language-store';

export function useTranslation() {
  const { t, lang, setLanguage } = useLanguageStore();
  return { t, lang, setLanguage };
}
