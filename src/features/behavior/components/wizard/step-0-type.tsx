'use client';

import { motion } from 'framer-motion';
import { X, Star, AlertTriangle } from 'lucide-react';

interface Props {
  onComplete: (type: 'positive' | 'negative') => void;
  onBack: () => void;
}

export function BehaviorWizardStep0({ onComplete, onBack }: Props) {
  const handleTypeSelect = (type: 'positive' | 'negative') => {
    // Auto-advance immediately when type is selected
    onComplete(type);
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Header - Floating */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5 text-zinc-700" />
            </button>
            <div className="text-center">
              <div className="text-sm font-semibold text-zinc-900">Record Behavior</div>
            </div>
            <div className="w-11" />
          </div>
        </div>
      </div>

      {/* Content - Centered, No Scroll */}
      <div className="flex-1 flex flex-col justify-center px-6 pb-6 max-w-4xl mx-auto w-full pt-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-zinc-900">
              What type of behavior?
            </h1>
            <p className="text-sm md:text-base lg:text-lg text-zinc-600">
              Choose whether this is a positive action or needs correction
            </p>
          </div>

          {/* Choice Cards - Stacked on mobile, side-by-side on larger screens */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {/* Positive Behavior */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              onClick={() => handleTypeSelect('positive')}
              className="group relative w-full overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-green-600 to-green-500 text-white shadow-xl shadow-green-500/20 hover:shadow-2xl hover:shadow-green-500/30 transition-all duration-300 active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Star className="w-8 h-8 md:w-10 md:h-10 text-white fill-white" strokeWidth={2} />
                </div>
                
                {/* Text */}
                <div className="flex-1 text-left">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">Positive</h2>
                  <p className="text-sm md:text-base text-purple-100">
                    Reward good behavior, effort, or achievement
                  </p>
                </div>
              </div>

              {/* Examples - Properly positioned */}
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-xs md:text-sm text-green-100 font-medium mb-2">Examples:</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Excellent work
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Helped others
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Great participation
                  </span>
                </div>
              </div>
            </motion.button>

            {/* Negative Behavior */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              onClick={() => handleTypeSelect('negative')}
              className="group relative w-full overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-red-600 to-red-500 text-white shadow-xl shadow-red-500/20 hover:shadow-2xl hover:shadow-red-500/30 transition-all duration-300 active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={2} />
                </div>
                
                {/* Text */}
                <div className="flex-1 text-left">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">Negative</h2>
                  <p className="text-sm md:text-base text-purple-100">
                    Address behavior that needs correction
                  </p>
                </div>
              </div>

              {/* Examples - Properly positioned */}
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-xs md:text-sm text-red-100 font-medium mb-2">Examples:</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Disruption
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Late to class
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Incomplete work
                  </span>
                </div>
              </div>
            </motion.button>
          </div>

          {/* Helper Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-xs md:text-sm text-zinc-500"
          >
            You can select multiple students in the next step
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
