/**
 * TranslatedName Component
 * 
 * Displays an Arabic name with automatic translation based on language setting
 */

'use client';

import { useDisplayName } from '@/hooks/use-name-translation';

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
  className,
  fallback = '-'
}: TranslatedNameProps) {
  const displayName = useDisplayName(arabicName);

  return (
    <span className={className}>
      {displayName || fallback}
    </span>
  );
}

/**
 * Inline variant for use in text
 */
export function InlineTranslatedName({ 
  arabicName,
  fallback = '-'
}: Omit<TranslatedNameProps, 'className'>) {
  const displayName = useDisplayName(arabicName);
  return <>{displayName || fallback}</>;
}
