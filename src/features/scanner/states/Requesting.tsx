/**
 * Camera permission requesting state
 */

import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';
interface RequestingProps {
  locale: 'en' | 'ar';
}

export function Requesting({ locale }: RequestingProps) {
  const { t } = useTranslation();
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <motion.div
          className="h-16 w-16 rounded-full"
          style={{ backgroundColor: 'var(--mode-active)' }}
          animate={{
            opacity: [0.4, 1, 0.4],
            scale: [0.95, 1.05, 0.95],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <p
          className="text-base font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t('permissions.requesting')}
        </p>
      </div>
    </div>
  );
}
