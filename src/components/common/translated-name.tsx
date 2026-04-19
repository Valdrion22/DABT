/**
 * TranslatedName Component
 * 
 * Displays an Arabic name with automatic translation based on language setting
 */

'use client';

import { useTranslation } from '@/lib/i18n-stub';

interface TranslatedNameProps {
  /**
   * Arabic name to display/translate
   */
  arabicName: string | null | undefined;
  
  /**
   * Optional CSS class name
   */
  className?: string;
  
  /**
   * Fallback text when name is empty
   */
  fallback?: string;
}

/**
 * Component that automatically translates and displays names
 * based on current language setting
 */
export function TranslatedName({ 
  arabicName, 
  className = '', 
  fallback = 'Unknown' 
}: TranslatedNameProps) {
  const { isArabic } = useTranslation();
  
  if (!arabicName) {
    return <span className={className}>{fallback}</span>;
  }
  
  // For now, just display the Arabic name since we don't have translation service
  // TODO: Implement actual translation service
  return <span className={className}>{arabicName}</span>;
}

/**
 * Inline variant for use in text
 */
export function InlineTranslatedName({ 
  arabicName,
  fallback = '-'
}: Omit<TranslatedNameProps, 'className'>) {
  const { isArabic } = useTranslation();
  
  if (!arabicName) {
    return <>{fallback}</>;
  }
  
  // For now, just display the Arabic name since we don't have translation service
  // TODO: Implement actual translation service
  return <>{arabicName}</>;
}