/**
 * Confirm exit dialog when scans are in progress
 */

import { motion, AnimatePresence } from 'framer-motion';

interface ConfirmExitSheetProps {
  isVisible: boolean;
  scannedCount: number;
  onConfirm: () => void;
  onCancel: () => void;
  locale: 'en' | 'ar';
}

export function ConfirmExitSheet({
  isVisible,
  scannedCount,
  onConfirm,
  onCancel,
  locale,
}: ConfirmExitSheetProps) {
  const content = {
    en: {
      title: 'Exit Scanner?',
      message: `You've scanned ${scannedCount} student${
        scannedCount === 1 ? '' : 's'
      }. Are you sure you want to exit?`,
      confirm: 'Exit Anyway',
      cancel: 'Continue Scanning',
    },
    ar: {
      title: 'الخروج من الماسح؟',
      message: `لقد مسحت ${scannedCount} طالب. هل تريد الخروج؟`,
      confirm: 'الخروج على أي حال',
      cancel: 'متابعة المسح',
    },
  };

  const text = content[locale];

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(11, 11, 15, 0.4)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onCancel}
          />

          {/* Sheet */}
          <motion.div
            className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md overflow-hidden rounded-[20px]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-lg)',
            }}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 26,
            }}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            <div className="p-6">
              <h3
                className="text-md font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {text.title}
              </h3>
              <p
                className="mt-2 text-base leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {text.message}
              </p>
            </div>

            <div
              className="flex gap-3 border-t p-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <button
                onClick={onCancel}
                className="flex-1 rounded-[14px] px-4 py-3 text-base font-medium transition-colors"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-primary)',
                }}
              >
                {text.cancel}
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 rounded-[14px] px-4 py-3 text-base font-medium text-white transition-colors"
                style={{
                  backgroundColor: 'var(--danger-500)',
                }}
              >
                {text.confirm}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
