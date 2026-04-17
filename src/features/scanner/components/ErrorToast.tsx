/**
 * Error toast notification with retry action
 */

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface ErrorToastProps {
  isVisible: boolean;
  message: string;
  onRetry?: () => void;
  locale: 'en' | 'ar';
}

export function ErrorToast({
  isVisible,
  message,
  onRetry,
  locale,
}: ErrorToastProps) {
  const retryText = {
    en: 'Retry',
    ar: 'إعادة المحاولة',
  };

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
              borderInlineStart: '4px solid var(--danger-500)',
            }}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--danger-500)' }}
            >
              <AlertCircle className="h-4 w-4 text-white" />
            </div>
            <p
              className="flex-1 text-sm leading-relaxed"
              style={{ color: 'var(--text-primary)' }}
            >
              {message}
            </p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="shrink-0 rounded-[10px] px-3 py-1.5 text-sm font-medium transition-colors"
                style={{
                  color: 'var(--danger-500)',
                  backgroundColor: 'transparent',
                }}
              >
                {retryText[locale]}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
