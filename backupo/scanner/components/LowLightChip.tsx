/**
 * Low-light indicator chip
 */

import { Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LowLightChipProps {
  isVisible: boolean;
  locale: 'en' | 'ar';
}

export function LowLightChip({ isVisible, locale }: LowLightChipProps) {
  const text = {
    en: 'Low light',
    ar: 'إضاءة منخفضة',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="absolute start-4 top-4 flex items-center gap-2 rounded-full px-3 py-2"
          style={{
            backgroundColor: 'rgba(245, 158, 11, 0.9)',
            backdropFilter: 'blur(8px)',
          }}
          initial={{ opacity: 0, x: locale === 'ar' ? 20 : -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: locale === 'ar' ? 20 : -20 }}
          transition={{ duration: 0.22 }}
        >
          <Moon className="h-4 w-4 text-white" />
          <span className="text-xs font-medium text-white">{text[locale]}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
