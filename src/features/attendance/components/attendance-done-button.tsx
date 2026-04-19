'use client';

import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface AttendanceDoneButtonProps {
  presentCount: number;
  totalCount: number;
  onDone: () => Promise<void> | void;
  locale: 'en' | 'ar';
}

export function AttendanceDoneButton({
  presentCount,
  totalCount,
  onDone,
  locale,
}: AttendanceDoneButtonProps) {
  const [isSaving, setIsSaving] = useState(false);
  const isRTL = locale === 'ar';
  const isDisabled = presentCount === 0;

  const handleClick = async () => {
    if (isDisabled || isSaving) return;
    
    setIsSaving(true);
    try {
      await onDone();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.button
      whileTap={!isDisabled && !isSaving ? { scale: 0.96 } : {}}
      onClick={handleClick}
      disabled={isDisabled || isSaving}
      className={`
        relative h-14 px-8 rounded-2xl font-bold text-base overflow-hidden
        transition-all duration-300
        ${
          isDisabled
            ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/10'
            : isSaving
            ? 'bg-emerald-500 text-white cursor-wait'
            : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40'
        }
      `}
    >
      {/* Animated gradient background */}
      {!isDisabled && !isSaving && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}

      {/* Content */}
      <span className="relative flex items-center gap-2">
        {isSaving ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{isRTL ? 'جاري الحفظ...' : 'Saving...'}</span>
          </>
        ) : (
          <>
            <Check className="w-5 h-5" />
            <span>{isRTL ? 'تم' : 'Done'}</span>
          </>
        )}
      </span>

      {/* Pulse effect when enabled */}
      {!isDisabled && !isSaving && (
        <motion.div
          className="absolute inset-0 rounded-2xl bg-emerald-400"
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: [0, 0.3, 0], scale: [1, 1.05, 1] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.button>
  );
}
