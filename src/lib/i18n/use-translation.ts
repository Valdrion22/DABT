/**
 * Translation Hook
 * Provides easy access to translations based on current language
 */

'use client';

import { useLanguageContext } from '@/contexts/language-context';
import { translations, type Translations, type Language } from './translations';

export function useTranslation() {
  const { language, isRTL, isLoaded } = useLanguageContext();
  const lang = language as Language;
  
  return {
    t: translations[lang] as Translations,
    locale: lang,
    language: lang,
    isRTL,
    isArabic: isRTL,
    isReady: isLoaded,
    isLoaded,
  };
}

// Helper function for server components
export function getTranslation(locale: Language): Translations {
  return translations[locale];
}
