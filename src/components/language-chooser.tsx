/**
 * Language Chooser Component
 * 
 * A reusable component for switching between Arabic and English
 * Can be used in headers, settings, or anywhere in the app
 */

'use client';

import { useLanguage } from '@/hooks/use-language';
import { useTranslation } from '@/lib/i18n';
import { Languages, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LanguageChooserProps {
  variant?: 'default' | 'compact' | 'icon-only';
  className?: string;
  showIcon?: boolean;
}

export function LanguageChooser({ 
  const { t, language } = useLanguage();
  variant = 'default', 
  className,
  showIcon = true 
}: LanguageChooserProps) {
  const { language, setLanguage  } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  // Icon-only variant (for compact spaces)
  if (variant === 'icon-only') {
    return (
      <button
        onClick={toggleLanguage}
        className={cn(
          'flex items-center justify-center',
          'w-10 h-10 rounded-lg',
          'bg-white hover:bg-slate-50',
          'border border-slate-200',
          'transition-all duration-200',
          'hover:shadow-md',
          'focus:outline-none focus:ring-2 focus:ring-blue-500',
          className
        )}
        aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
        title={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
      >
        <Globe className="w-5 h-5 text-slate-600" />
      </button>
    );
  }

  // Compact variant (small button with text)
  if (variant === 'compact') {
    return (
      <button
        onClick={toggleLanguage}
        className={cn(
          'flex items-center gap-2 px-3 py-2',
          'bg-white hover:bg-slate-50',
          'border border-slate-200 rounded-lg',
          'text-sm font-medium text-slate-700',
          'transition-all duration-200',
          'hover:shadow-md',
          'focus:outline-none focus:ring-2 focus:ring-blue-500',
          className
        )}
      >
        {showIcon && <Languages className="w-4 h-4" />}
        <span>{language === 'ar' ? 'English' : 'العربية'}</span>
      </button>
    );
  }

  // Default variant (toggle switch style)
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {showIcon && (
        <Globe className="w-5 h-5 text-slate-600" />
      )}
      
      <div className="relative inline-flex items-center">
        {/* Toggle Button */}
        <button
          onClick={toggleLanguage}
          className={cn(
            'relative flex items-center',
            'w-32 h-10 rounded-full',
            'bg-gradient-to-r from-blue-500 to-blue-600',
            'shadow-md hover:shadow-lg',
            'transition-all duration-300',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
          )}
          aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
        >
          {/* Sliding Background */}
          <div
            className={cn(
              'absolute top-1 h-8 w-[60px] rounded-full',
              'bg-white shadow-md',
              'transition-all duration-300 ease-in-out',
              language === 'ar' ? 'right-1' : 'left-1'
            )}
          />
          
          {/* Arabic Label */}
          <div
            className={cn(
              'flex-1 flex items-center justify-center',
              'text-sm font-bold transition-colors duration-300',
              'relative z-10',
              language === 'ar' ? 'text-blue-600' : 'text-white'
            )}
          >
            عربي
          </div>
          
          {/* English Label */}
          <div
            className={cn(
              'flex-1 flex items-center justify-center',
              'text-sm font-bold transition-colors duration-300',
              'relative z-10',
              language === 'en' ? 'text-blue-600' : 'text-white'
            )}
          >
            EN
          </div>
        </button>
      </div>
    </div>
  );
}

/**
 * Dropdown Language Chooser
 * Alternative style with dropdown menu
 */
export function LanguageDropdown({ className }: { className?: string }) {
  const { language, setLanguage  } = useLanguage();

  return (
    <div className={cn('relative', className)}>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as 'ar' | 'en')}
        className={cn(
          'appearance-none',
          'px-4 py-2 pr-10',
          'bg-white border border-slate-200 rounded-lg',
          'text-sm font-medium text-slate-700',
          'hover:bg-slate-50 hover:border-slate-300',
          'focus:outline-none focus:ring-2 focus:ring-blue-500',
          'cursor-pointer transition-all duration-200',
          'shadow-sm hover:shadow-md'
        )}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <option value="ar">العربية</option>
        <option value="en">English</option>
      </select>
      
      {/* Custom dropdown arrow */}
      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
        <Languages className="w-4 h-4 text-slate-400" />
      </div>
    </div>
  );
}

/**
 * Minimal Language Toggle
 * Simple text-based toggle
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage  } = useLanguage();

  return (
    <button
      onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
      className={cn(
        'text-sm font-medium',
        'text-blue-600 hover:text-blue-700',
        'underline underline-offset-4',
        'transition-colors duration-200',
        className
      )}
    >
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  );
}
