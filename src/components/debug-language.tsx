'use client';

import { useTranslation, useLanguage } from '@/lib/i18n-stub';

/**
 * Debug component to show current language state
 * Add this temporarily to any page to debug language issues
 */
export function DebugLanguage() {
  const { language: hookLang, isRTL } = useLanguage();
  const { t, language: transLang, isReady: isLoaded } = useTranslation();

  return (
    <div className="fixed bottom-4 right-4 z-[9999] p-4 bg-black/90 text-white rounded-lg shadow-2xl text-xs font-mono max-w-sm">
      <div className="font-bold mb-2 text-yellow-400">🐛 Language Debug</div>
      <div className="space-y-1">
        <div>Hook Language: <span className="text-green-400">{hookLang}</span></div>
        <div>Trans Language: <span className="text-green-400">{transLang}</span></div>
        <div>Is RTL: <span className="text-blue-400">{isRTL ? 'Yes' : 'No'}</span></div>
        <div>Is Loaded: <span className="text-blue-400">{isLoaded ? 'Yes' : 'No'}</span></div>
        <div>HTML dir: <span className="text-purple-400">{typeof document !== 'undefined' ? document.documentElement.dir : 'N/A'}</span></div>
        <div>HTML lang: <span className="text-purple-400">{typeof document !== 'undefined' ? document.documentElement.lang : 'N/A'}</span></div>
        <div className="pt-2 border-t border-white/20 mt-2">
          <div>Test Translation:</div>
          <div className="text-yellow-300">t('common.save') = {t('common.save')}</div>
          <div className="text-yellow-300">t('dashboard.dashboard') = {t('dashboard.dashboard')}</div>
        </div>
        <div className="pt-2 border-t border-white/20 mt-2">
          <div>LocalStorage:</div>
          <div className="text-orange-400">
            {typeof localStorage !== 'undefined' ? localStorage.getItem('dabt_language') || 'null' : 'N/A'}
          </div>
        </div>
      </div>
    </div>
  );
}
