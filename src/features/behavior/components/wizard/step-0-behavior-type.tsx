'use client';

import { motion } from 'framer-motion';
import { Star, ShieldAlert } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useButtonHaptic } from '@/lib/hooks/useHapticFeedback';
import { useRef, useEffect } from 'react';

interface Step0BehaviorTypeProps {
  onSelect: (type: 'positive' | 'negative') => void;
}

export function Step0BehaviorType({ onSelect }: Step0BehaviorTypeProps) {
  const { t } = useTranslation();
  const { onPress } = useButtonHaptic();
  const positiveButtonRef = useRef<HTMLButtonElement>(null);
  
  // Auto-focus first button for keyboard navigation
  useEffect(() => {
    positiveButtonRef.current?.focus();
  }, []);

  // Keyboard shortcuts: 1 for positive, 2 for negative
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: '1',
        callback: () => handleSelect('positive'),
        description: 'Select positive behavior',
      },
      {
        key: '2',
        callback: () => handleSelect('negative'),
        description: 'Select negative behavior',
      },
    ],
  });

  const handleSelect = (type: 'positive' | 'negative') => {
    onPress();
    onSelect(type);
  };
  
  return (
    <div className="flex-1 flex flex-col justify-center py-8">
      {/* Title */}
      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-[2rem] font-extrabold text-gray-900 leading-tight mb-2">
          What happened?
        </h1>
        <p className="text-base text-gray-500 font-medium">
          Choose the type of behavior to record
        </p>
      </motion.div>

      {/* Cards */}
      <div className="space-y-4" role="group" aria-label="Behavior type selection">
        {/* Positive Card */}
        <motion.button
          ref={positiveButtonRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          whileTap={{ scale: 0.97, y: 2 }}
          onClick={() => handleSelect('positive')}
          className="w-full group relative focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
          aria-label="Positive behavior - Reward students with stars"
          role="button"
          tabIndex={0}
        >
          <div className="absolute inset-0 rounded-[1.25rem] bg-emerald-200 translate-y-[5px]" aria-hidden="true" />
          <div className="relative bg-white rounded-[1.25rem] border-2 border-emerald-200 p-6 transition-all group-hover:border-emerald-400 group-active:translate-y-[3px]">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-200" aria-hidden="true">
                <Star className="w-8 h-8 text-white" fill="white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-xl font-bold text-gray-900 mb-0.5">{t.dashboard.goodBehavior}</h3>
                <p className="text-[15px] font-semibold text-emerald-600 mb-1.5" dir="rtl">
                  {t.behaviorWizard.positiveBehavior}
                </p>
                <p className="text-sm text-gray-500">
                  {t.behaviorWizard.rewardStudentsWithStars}
                </p>
              </div>
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-100 transition-colors" aria-hidden="true">
                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              {[t.behaviorWizard.tagHomework, t.behaviorWizard.tagParticipation, t.behaviorWizard.tagHelpingOthers].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </motion.button>

        {/* Negative Card */}
        <motion.button
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          whileTap={{ scale: 0.97, y: 2 }}
          onClick={() => handleSelect('negative')}
          className="w-full group relative focus:outline-none focus:ring-4 focus:ring-orange-500/30"
          aria-label="Negative behavior - Document violations"
          role="button"
          tabIndex={0}
        >
          <div className="absolute inset-0 rounded-[1.25rem] bg-orange-200 translate-y-[5px]" aria-hidden="true" />
          <div className="relative bg-white rounded-[1.25rem] border-2 border-orange-200 p-6 transition-all group-hover:border-orange-400 group-active:translate-y-[3px]">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-orange-200" aria-hidden="true">
                <ShieldAlert className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-xl font-bold text-gray-900 mb-0.5">{t.dashboard.badBehavior}</h3>
                <p className="text-[15px] font-semibold text-orange-600 mb-1.5" dir="rtl">
                  {t.behaviorWizard.negativeBehavior}
                </p>
                <p className="text-sm text-gray-500">
                  {t.behaviorWizard.documentViolations}
                </p>
              </div>
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center group-hover:bg-orange-100 transition-colors" aria-hidden="true">
                <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              {[t.behaviorWizard.tagDisruption, t.behaviorWizard.tagNoHomework, t.behaviorWizard.tagLateArrival].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-orange-50 text-xs font-semibold text-orange-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </motion.button>
      </div>

      {/* Keyboard hint */}
      <div className="text-center text-sm text-gray-500 mt-4" role="status" aria-live="polite">
        <p>Press <kbd className="px-2 py-1 bg-gray-100 rounded font-mono">1</kbd> or <kbd className="px-2 py-1 bg-gray-100 rounded font-mono">2</kbd> to select</p>
      </div>
    </div>
  );
}
