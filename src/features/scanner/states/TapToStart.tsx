/**
 * iOS Safari autoplay block state
 */

import { Play } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';
interface TapToStartProps {
  locale: 'en' | 'ar';
  onTap: () => void;
}

export function TapToStart({ locale, onTap }: TapToStartProps) {
  const { t } = useTranslation();
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(11,11,15,0.6) 0%, rgba(11,11,15,0.9) 100%)',
        }}
      />
      <button
        onClick={onTap}
        className="relative flex h-24 w-24 items-center justify-center rounded-[20px] transition-transform active:scale-95"
        style={{
          background: `linear-gradient(135deg, var(--mode-active) 0%, var(--mode-active) 100%)`,
          filter: 'brightness(0.92)',
          boxShadow: 'var(--mode-active-glow)',
        }}
        aria-label={t('tapToStart')}
      >
        <Play className="h-10 w-10 text-white" fill="white" />
      </button>
      <p
        className="absolute bottom-8 text-base font-medium text-white"
      >
        {t('tapToStart')}
      </p>
    </div>
  );
}
