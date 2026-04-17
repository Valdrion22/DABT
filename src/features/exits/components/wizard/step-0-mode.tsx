'use client';

import { motion } from 'framer-motion';
import { X, User, Users } from 'lucide-react';

interface Props {
  onComplete: (mode: 'single' | 'group') => void;
  onBack: () => void;
}

export function ExitWizardStep0({ onComplete, onBack }: Props) {
  const handleModeSelect = (mode: 'single' | 'group') => {
    // Auto-advance immediately when mode is selected
    onComplete(mode);
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Header - Minimal */}
      <div className="flex-shrink-0 px-4 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-zinc-700" />
          </button>
          <div className="text-xs font-medium text-zinc-500">New Exit</div>
          <div className="w-10" /> {/* Spacer */}
        </div>
      </div>

      {/* Content - Centered, No Scroll */}
      <div className="flex-1 flex flex-col justify-center px-6 pb-6 max-w-4xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-zinc-900">
              Select Mode
            </h1>
            <p className="text-sm md:text-base lg:text-lg text-zinc-600">
              Choose how many students are exiting
            </p>
          </div>

          {/* Choice Cards - Stacked on mobile, side-by-side on larger screens */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {/* Single Student */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              onClick={() => handleModeSelect('single')}
              className="group relative w-full overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-purple-600 to-purple-500 text-white shadow-xl shadow-purple-500/20 hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <User className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={2} />
                </div>
                
                {/* Text */}
                <div className="flex-1 text-left">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">Single Student</h2>
                  <p className="text-sm md:text-base text-purple-100">
                    Select or scan one student
                  </p>
                </div>
              </div>

              {/* Examples - Properly positioned */}
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-xs md:text-sm text-purple-100 font-medium mb-2">Use for:</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Doctor appointment
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Early pickup
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Individual exit
                  </span>
                </div>
              </div>
            </motion.button>

            {/* Group Exit */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              onClick={() => handleModeSelect('group')}
              className="group relative w-full overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-xl shadow-blue-500/20 hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Users className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={2} />
                </div>
                
                {/* Text */}
                <div className="flex-1 text-left">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">Group Exit</h2>
                  <p className="text-sm md:text-base text-blue-100">
                    Select or scan multiple students
                  </p>
                </div>
              </div>

              {/* Examples - Properly positioned */}
              <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-xs md:text-sm text-blue-100 font-medium mb-2">Use for:</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Field trip
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Bus departure
                  </span>
                  <span className="px-2 py-1 rounded-full bg-white/20 text-xs md:text-sm">
                    Class activity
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
            You can assign destinations in the next steps
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
