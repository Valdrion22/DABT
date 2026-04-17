/**
 * Language Hook
 * 
 * Manages language state (Arabic/English) with localStorage persistence
 * 
 * Features:
 * - Persistent language preference
 * - RTL/LTR direction management
 * - Translation helper
 * 
 * @version 1.0.0
 */

'use client';

import { useState, useEffect, useCallback } from 'react';

export type Language = 'ar' | 'en';

const STORAGE_KEY = 'dabt_language';
const DEFAULT_LANGUAGE: Language = 'en'; // English first (changed from 'ar')

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load language from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored && (stored === 'ar' || stored === 'en')) {
      setLanguageState(stored);
    }
    setIsLoaded(true);
  }, []);

  // Save language to localStorage
  const setLanguage = useCallback((newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem(STORAGE_KEY, newLanguage);
    
    // Update document direction
    document.documentElement.dir = newLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLanguage;
  }, []);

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
    isRTL: language === 'ar',
    isLoaded,
    t,
  };
}
