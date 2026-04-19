/**
 * Success toast notification
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { useLanguage } from '@/lib/i18n-stub';

interface SuccessToastProps {
  isVisible: boolean;
  message: string;
  locale: 'en' | 'ar';
}

export function SuccessToast({ isVisible, message, locale }: SuccessToastProps) {
  const { direction } = useLanguage();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 380,
            damping: 26,
          }}
        >
          <div
            className="flex items-start gap-3 rounded-[14px] border p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              boxShadow: 'var(--shadow-md)',
              borderInlineStart: '4px solid var(--success-500)',
            }}
            dir={direction}
          >
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--success-500)' }}
            >
              <Check className="h-4 w-4 text-white" />
            </div>
            <p
              className="flex-1 text-sm leading-relaxed"
              style={{ color: 'var(--text-primary)' }}
            >
              {message}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
