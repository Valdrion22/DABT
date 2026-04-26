/**
 * Success toast notification - Enhanced UI
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';

interface SuccessToastProps {
  isVisible: boolean;
  message: string;
  locale: 'en' | 'ar';
}

export function SuccessToast({ isVisible, message, locale }: SuccessToastProps) {
  const { direction  } = useLanguageContext();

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
            className="relative overflow-hidden flex items-start gap-4 rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50 p-4 shadow-2xl shadow-emerald-500/20 backdrop-blur-xl"
            dir={direction}
          >
            {/* Animated gradient accent */}
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-green-600" />
            
            <motion.div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/30"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 500,
                damping: 25,
                delay: 0.1,
              }}
            >
              <Check className="h-5 w-5 text-white" strokeWidth={2.5} />
            </motion.div>
            <p className="flex-1 text-sm font-medium leading-relaxed text-emerald-900 pt-1">
              {message}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
