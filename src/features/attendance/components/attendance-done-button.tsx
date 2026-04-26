'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Check, Loader2, Sparkles } from 'lucide-react';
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
  const [showSuccess, setShowSuccess] = useState(false);
  const isDisabled = presentCount === 0;
  const progress = totalCount > 0 ? (presentCount / totalCount) * 100 : 0;

  const handleClick = async () => {
    if (isDisabled || isSaving) return;
    setIsSaving(true);
    try {
      await onDone();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.button
      whileTap={!isDisabled && !isSaving ? { scale: 0.96 } : {}}
      whileHover={!isDisabled && !isSaving ? { scale: 1.02 } : {}}
      onClick={handleClick}
      disabled={isDisabled || isSaving}
      className={`
        relative h-12 px-6 rounded-xl font-bold text-[13px] overflow-hidden
        transition-all duration-300 min-w-[120px]
        ${
          isDisabled
            ? 'bg-white/[0.04] text-white/20 cursor-not-allowed border border-white/[0.04]'
            : isSaving
            ? 'bg-emerald-500/20 text-emerald-300 cursor-wait border border-emerald-500/30'
            : showSuccess
            ? 'bg-emerald-600 text-white border border-emerald-500/50'
            : 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg shadow-emerald-500/30 border border-emerald-400/20'
        }
      `}
    >
      {/* Animated gradient overlay */}
      {!isDisabled && !isSaving && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          animate={{ x: ['-200%', '200%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Progress bar background */}
      {!isDisabled && presentCount > 0 && (
        <motion.div
          className="absolute inset-0 bg-emerald-400/20"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ transformOrigin: 'left' }}
        />
      )}

      {/* Content */}
      <span className="relative flex items-center justify-center gap-2 z-10">
        <AnimatePresence mode="wait">
          {isSaving ? (
            <motion.div
              key="saving"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{locale === 'ar' ? 'جاري الحفظ...' : 'Saving...'}</span>
            </motion.div>
          ) : showSuccess ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.div>
              <span>{locale === 'ar' ? 'تم الحفظ!' : 'Saved!'}</span>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2"
            >
              <Check className="w-4 h-4" strokeWidth={2.5} />
              <span>{locale === 'ar' ? 'تم' : 'Done'}</span>
              {presentCount > 0 && (
                <motion.span
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-1 px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-bold tabular-nums"
                >
                  {presentCount}
                </motion.span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </span>

      {/* Shine effect on hover */}
      {!isDisabled && !isSaving && (
        <motion.div
          className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
          }}
        />
      )}
    </motion.button>
  );
}
