/**
 * Global Language Context
 * Provides language state to entire application
 */

'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
  isLoaded: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'dabt_language';
const DEFAULT_LANGUAGE: Language = 'ar';

// Helper to get initial language synchronously (before React hydration)
function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored && (stored === 'ar' || stored === 'en')) {
      return stored;
    }
  } catch (e) {
    // localStorage might not be available
  }
  
  return DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Initialize with the stored value immediately to prevent flash
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [isLoaded, setIsLoaded] = useState(false);

  // Apply language to document on mount (runs once)
  useEffect(() => {
    const currentLang = getInitialLanguage();
    setLanguageState(currentLang);
    
    // Apply to document
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    
    setIsLoaded(true);
  }, []);

  const setLanguage = useCallback((newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem(STORAGE_KEY, newLanguage);
    
    // Update document immediately
    document.documentElement.dir = newLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLanguage;
    
    // Force a small delay to ensure all components re-render properly
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('languagechange', { detail: { language: newLanguage } }));
    }, 0);
  }, []);

  const value: LanguageContextValue = {
    language,
    setLanguage,
    isRTL: language === 'ar',
    isLoaded,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

export const useLanguageContext = useLanguage;
