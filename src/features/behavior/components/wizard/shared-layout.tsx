'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';

interface SharedLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  accentColor?: 'purple' | 'green' | 'red';
}

export function SharedLayout({ children, currentStep, totalSteps, onBack, accentColor = 'purple' }: SharedLayoutProps) {
  const progress = ((currentStep + 1) / totalSteps) * 100;
  
  const colors = {
    purple: { bg: 'from-purple-50', bar: 'from-purple-500 to-purple-600', text: 'text-purple-600' },
    green: { bg: 'from-green-50', bar: 'from-green-500 to-emerald-600', text: 'text-green-600' },
    red: { bg: 'from-red-50', bar: 'from-red-500 to-rose-600', text: 'text-red-600' },
  };

  const theme = colors[accentColor];

  return (
    <div className={`min-h-[100dvh] flex flex-col bg-gradient-to-b ${theme.bg} to-white`}>
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="w-full max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back</span>
            </button>

            <div className={`flex items-center gap-2 text-sm font-semibold ${theme.text}`}>
              <Sparkles className="w-4 h-4" />
              <span>Step {currentStep + 1} of {totalSteps}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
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
      <div className="w-full max-w-2xl mx-auto px-4 py-6 flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
