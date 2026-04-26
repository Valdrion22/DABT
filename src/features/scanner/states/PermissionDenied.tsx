/**
 * Camera permission denied state
 */

import { CameraOff } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';
interface PermissionDeniedProps {
  locale: 'en' | 'ar';
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function PermissionDenied({
  locale,
  onRetry,
  onOpenSettings,
}: PermissionDeniedProps) {
  const { t } = useTranslation();
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div
        className="flex max-w-sm flex-col items-center gap-6 rounded-[20px] border p-8 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        >
          <CameraOff
            className="h-8 w-8"
            style={{ color: 'var(--text-secondary)' }}
          />
        </div>

        <div className="space-y-2">
          <h3
            className="text-md font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {t('permissions.denied')}
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('permissions.deniedMessage')}
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <button
            onClick={onOpenSettings}
            className="rounded-[14px] px-6 py-3 text-base font-medium text-white transition-transform active:scale-98"
            style={{
              backgroundColor: 'var(--mode-active)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {t('permissions.grant')}
          </button>
          <button
            onClick={onRetry}
            className="rounded-[14px] px-6 py-3 text-base font-medium transition-colors"
            style={{
              color: 'var(--text-secondary)',
              backgroundColor: 'transparent',
            }}
          >
            {t('permissions.retry')}
          </button>
        </div>
      </div>
    </div>
  );
}
