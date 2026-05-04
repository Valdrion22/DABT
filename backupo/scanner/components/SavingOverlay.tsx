/**
 * Saving state overlay
 */

import { motion, AnimatePresence } from 'framer-motion';

interface SavingOverlayProps {
  isVisible: boolean;
  locale: 'en' | 'ar';
}

export function SavingOverlay({ isVisible, locale }: SavingOverlayProps) {
  const text = {
    en: 'Saving...',
    ar: 'جارٍ الحفظ...',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(11, 11, 15, 0.4)',
            backdropFilter: 'blur(4px)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <motion.div
            className="flex items-center gap-3 rounded-[20px] px-6 py-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-lg)',
            }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 26,
            }}
          >
            <motion.div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: 'var(--mode-active)' }}
              animate={{
                opacity: [0.4, 1, 0.4],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <span
              className="text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {text[locale]}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
