/**
 * Language Provider Component
 * 
 * Manages document-level language attributes and direction
 * Updates <html> tag's lang and dir attributes when language changes
 */

'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { language, isLoaded } = useLanguage();

  useEffect(() => {
    if (!isLoaded) return;

    // Update document direction and language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isLoaded]);

  return <>{children}</>;
}
