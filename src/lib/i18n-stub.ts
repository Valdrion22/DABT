/**
 * Temporary stub for removed translation system
 * Returns the key as-is until proper English text is restored
 */
export function useTranslation() {
  return {
    t: (key: string) => key,
    language: 'en',
    isRTL: false,
    direction: 'ltr' as const,
    isReady: true,
  };
}

export function useLanguage() {
  return {
    language: 'en' as const,
    setLanguage: () => {},
    toggleLanguage: () => {},
    isRTL: false,
    direction: 'ltr' as const,
    textAlign: 'left' as const,
  };
}
