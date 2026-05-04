/**
 * Error toast notification with retry action - Enhanced UI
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
          initial={{ y: 100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.95 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
          }}
        >
          <div
            className="relative overflow-hidden flex items-start gap-4 rounded-2xl border-2 border-red-200 bg-gradient-to-br from-red-50 to-rose-50 p-4 shadow-2xl shadow-red-500/20 backdrop-blur-xl"
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Animated gradient accent */}
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-500 to-rose-600" />
            
            <motion.div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/30"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 500,
                damping: 25,
                delay: 0.1,
              }}
            >
              <AlertCircle className="h-5 w-5 text-white" strokeWidth={2.5} />
            </motion.div>
            <p className="flex-1 text-sm font-medium leading-relaxed text-red-900 pt-1">
              {message}
            </p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="shrink-0 rounded-lg px-4 py-2 text-sm font-semibold bg-red-600 text-white hover:bg-red-700 shadow-lg transition-all hover:shadow-xl hover:scale-105 active:scale-95"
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
