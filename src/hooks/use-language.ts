/**
 * Language Hook
 * 
 * Re-exports the global language context for backwards compatibility
 * All language state is now managed by the global LanguageContext
 * 
 * Features:
 * - Persistent language preference
 * - RTL/LTR direction management
 * - Translation helper
 * 
 * @version 2.0.0 - Now uses global LanguageContext
 */

'use client';

import { useCallback } from 'react';
import { useLanguageContext } from '@/contexts/language-context';

export type Language = 'ar' | 'en';

export function useLanguage() {
  const { language, setLanguage, isRTL, isLoaded } = useLanguageContext();

  // Translation helper - supports both key-based and direct translation
  const t = useCallback((keyOrAr: string, en?: string) => {
    // If en is provided, use direct translation
    if (en !== undefined) {
      return language === 'ar' ? keyOrAr : en;
    }
    // Otherwise, return the key as-is (for translation keys)
    return keyOrAr;
  }, [language]);

  return {
    language,
    setLanguage,
    isRTL,
    isLoaded,
    t,
    direction: isRTL ? 'rtl' : 'ltr', // Added for compatibility
  };
}
