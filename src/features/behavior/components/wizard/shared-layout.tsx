'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, X, Sparkles } from 'lucide-react';
import { useWizardKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useButtonHaptic } from '@/lib/hooks/useHapticFeedback';

interface SharedLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  accentColor?: 'emerald' | 'orange' | 'purple';
}

export function BehaviorSharedLayout({
  children,
  currentStep,
  totalSteps,
  onBack,
  accentColor = 'purple',
}: SharedLayoutProps) {
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const { onPress } = useButtonHaptic();

  const colors = {
    emerald: { 
      bg: 'from-emerald-50', 
      bar: 'from-emerald-500 to-emerald-600', 
      text: 'text-emerald-600',
      ring: 'focus:ring-emerald-500/30'
    },
    orange: { 
      bg: 'from-orange-50', 
      bar: 'from-orange-500 to-orange-600', 
      text: 'text-orange-600',
      ring: 'focus:ring-orange-500/30'
    },
    purple: { 
      bg: 'from-purple-50', 
      bar: 'from-purple-500 to-purple-600', 
      text: 'text-purple-600',
      ring: 'focus:ring-purple-500/30'
    },
  };

  const theme = colors[accentColor];

  // Keyboard shortcut for back navigation
  useWizardKeyboardShortcuts({
    onBack: () => {
      onPress();
      onBack();
    },
  });

  const handleBackClick = () => {
    onPress();
    onBack();
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex flex-col bg-gradient-to-b ${theme.bg} to-white overflow-y-auto`}>
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 safe-area-top">
        <div className="w-full max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={handleBackClick}
              className={`flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors min-h-[44px] rounded-lg px-3 -ml-3 focus:outline-none focus:ring-2 ${theme.ring}`}
              aria-label={currentStep === 0 ? 'Cancel and close' : 'Go back to previous step'}
              role="button"
              tabIndex={0}
            >
              {currentStep === 0 ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              )}
              <span className="font-medium">{currentStep === 0 ? 'Cancel' : 'Back'}</span>
            </button>

            <div className={`flex items-center gap-2 text-sm font-semibold ${theme.text}`} role="status" aria-live="polite" aria-atomic="true">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Step {currentStep + 1} of {totalSteps}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress: ${Math.round(progress)}%`}>
            <motion.div
              className={`h-full bg-gradient-to-r ${theme.bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-2xl mx-auto px-4 py-6 flex-1 flex flex-col pb-safe">
        {children}
      </div>

      {/* Safe area styles */}
      <style jsx global>{`
        .safe-area-top {
          padding-top: max(12px, env(safe-area-inset-top));
        }
        .pb-safe {
          padding-bottom: max(24px, env(safe-area-inset-bottom));
        }
      `}</style>
    </div>
  );
}
