/**
 * Torch (flashlight) toggle button
 */

import { Flashlight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TorchButtonProps {
  isVisible: boolean;
  isEnabled: boolean;
  onToggle: () => void;
  locale: 'en' | 'ar';
}

export function TorchButton({
  isVisible,
  isEnabled,
  onToggle,
  locale,
}: TorchButtonProps) {
  const label = {
    en: isEnabled ? 'Turn off flashlight' : 'Turn on flashlight',
    ar: isEnabled ? 'إيقاف المصباح' : 'تشغيل المصباح',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          onClick={onToggle}
          className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-95"
          style={{
            backgroundColor: isEnabled
              ? 'rgba(245, 158, 11, 0.9)'
              : 'var(--glass-bg)',
            backdropFilter: 'var(--glass-blur)',
            border: '1px solid var(--glass-border)',
          }}
          initial={{ opacity: 0, x: locale === 'ar' ? -20 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: locale === 'ar' ? -20 : 20 }}
          transition={{ duration: 0.22 }}
          aria-label={label[locale]}
        >
          <Flashlight
            className="h-5 w-5"
            style={{ color: isEnabled ? 'white' : 'var(--text-on-dark)' }}
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
