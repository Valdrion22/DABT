/**
 * Translation Hook
 * Provides easy access to translations based on current language
 */

'use client';

import { useMemo } from 'react';
import { useLanguageContext } from '@/contexts/language-context';
import { translations, type Translations, type Language } from './translations';
import { repairTextTree } from '@/lib/utils/text-encoding';

export function useTranslation() {
  const { language, isRTL, isLoaded } = useLanguageContext();
  const lang = language as Language;
  const t = useMemo(() => repairTextTree(translations[lang]) as Translations, [lang]);
  
  return {
    t,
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
  return repairTextTree(translations[locale]) as Translations;
}
