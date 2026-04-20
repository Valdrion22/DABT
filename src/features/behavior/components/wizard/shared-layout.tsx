'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';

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
  const progress = ((currentStep) / (totalSteps - 1)) * 100;

  const barColors = {
    emerald: 'bg-emerald-500',
    orange: 'bg-orange-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-[#FAFAFA] overflow-y-auto">
      {/* Minimal Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 safe-area-top">
        <div className="w-full max-w-xl mx-auto px-5 pt-3 pb-3">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors"
            >
              {currentStep === 0 ? (
                <X className="w-5 h-5 text-gray-500" />
              ) : (
                <ArrowLeft className="w-5 h-5 text-gray-700" />
              )}
            </button>

            <span className="text-sm font-semibold text-gray-400 tabular-nums">
              {currentStep + 1} / {totalSteps}
            </span>
          </div>

          {/* Segmented Progress Bar - Duolingo style */}
          <div className="flex gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className="flex-1 h-[5px] rounded-full bg-gray-200 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${barColors[accentColor]}`}
                  initial={{ width: 0 }}
                  animate={{ width: i < currentStep ? '100%' : i === currentStep ? '50%' : '0%' }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-xl mx-auto px-5 py-6 flex-1 flex flex-col pb-safe">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="flex-1 flex flex-col"
        >
          {children}
        </motion.div>
      </div>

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
