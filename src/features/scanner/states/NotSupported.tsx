/**
 * Browser not supported state
 */

import { Globe } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';
interface NotSupportedProps {
  locale: 'en' | 'ar';
}

export function NotSupported({ locale }: NotSupportedProps) {
  const { t } = useTranslation();
  const browsersData = t('notSupported.browsers');
  const browsers = Array.isArray(browsersData) ? browsersData : ['Chrome', 'Brave', 'Safari', 'Edge', 'Firefox'];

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
          <Globe
            className="h-8 w-8"
            style={{ color: 'var(--text-secondary)' }}
          />
        </div>

        <div className="space-y-2">
          <h3
            className="text-md font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {t('notSupported.title')}
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('notSupported.description')}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {browsers.map((browser) => (
            <span
              key={browser}
              className="rounded-[14px] px-4 py-2 text-sm font-medium"
              style={{
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-primary)',
              }}
            >
              {browser}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
