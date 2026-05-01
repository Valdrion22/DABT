'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translations, Language } from './translations';

interface LanguageStore {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.ar | typeof translations.en;
}

// Detect browser language
const detectBrowserLanguage = (): Language => {
  if (typeof window === 'undefined') return 'ar';
  
  const browserLang = navigator.language.toLowerCase();
  
  // Check if browser language is Arabic
  if (browserLang.startsWith('ar')) {
    return 'ar';
  }
  
  // Default to English for all other languages
  return 'en';
};

export const useLanguage = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'ar', // Will be overridden by persist or browser detection
      setLanguage: (lang: Language) => {
        set({ language: lang, t: translations[lang] });
        
        // Update HTML dir and lang attributes
        if (typeof document !== 'undefined') {
          document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
          document.documentElement.lang = lang;
        }
      },
      t: translations.ar,
    }),
    {
      name: 'dabt_language', // Changed to match requirement
      onRehydrateStorage: () => (state) => {
        if (state) {
          // If no language in storage, detect from browser
          if (!state.language) {
            const detectedLang = detectBrowserLanguage();
            state.setLanguage(detectedLang);
          } else {
            // Apply stored language
            state.setLanguage(state.language);
          }
        }
      },
    }
  )
);

// Initialize language on mount
if (typeof window !== 'undefined') {
  const store = useLanguage.getState();
  if (!store.language) {
    const detectedLang = detectBrowserLanguage();
    store.setLanguage(detectedLang);
  } else {
    // Apply current language to DOM
    document.documentElement.dir = store.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = store.language;
  }
}
