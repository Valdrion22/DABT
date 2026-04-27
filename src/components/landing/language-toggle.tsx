'use client';

import { Globe } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    const newLang = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-sm border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 hover:shadow-lg hover:shadow-purple-500/20 transition-all hover:scale-105 group"
    >
      <Globe className="w-5 h-5 text-purple-600 group-hover:rotate-12 transition-transform" />
      <span className="text-sm font-bold text-purple-900">
        {language === 'ar' ? 'English' : 'العربية'}
      </span>
    </button>
  );
}

