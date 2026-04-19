'use client';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WizardFooterProps {
  onBack?: () => void;
  onContinue: () => void;
  canProceed: boolean;
  continueText?: string;
  backText?: string;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  showCount?: boolean;
  count?: number;
  isLastStep?: boolean;
}

const accentColors = {
  orange: {
    from: '#FF9500',
    via: '#FF6B00',
    to: '#FF3B00',
    glow: 'rgba(255, 149, 0, 0.5)',
  },
  purple: {
    from: '#A855F7',
    via: '#9333EA',
    to: '#7E22CE',
    glow: 'rgba(168, 85, 247, 0.5)',
  },
  green: {
    from: '#10B981',
    via: '#059669',
    to: '#047857',
    glow: 'rgba(16, 185, 129, 0.5)',
  },
  red: {
    from: '#EF4444',
    via: '#DC2626',
    to: '#B91C1C',
    glow: 'rgba(239, 68, 68, 0.5)',
  },
  blue: {
    from: '#3B82F6',
    via: '#2563EB',
    to: '#1D4ED8',
    glow: 'rgba(59, 130, 246, 0.5)',
  },
};

export function WizardFooter({
  onBack,
  onContinue,
  canProceed,
  continueText = 'Continue',
  backText = 'Back',
  accentColor = 'blue',
  showCount = false,
  count = 0,
  isLastStep = false,
}: WizardFooterProps) {
  const colors = accentColors[accentColor];
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const buttonScale = useMotionValue(1);
  const buttonGlow = useTransform(
    buttonScale,
    [1, 1.05],
    [0, 20]
  );

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-50 pb-safe"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300, delay: 0.2 }}
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
      }}
    >
      <div className="mx-auto max-w-2xl px-4">
        <motion.div
          className="relative overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 shadow-2xl"
          style={{
            backdropFilter: 'blur(20px)',
            background: 'rgba(255, 255, 255, 0.8)',
          }}
          whileHover={{ scale: 1.01 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        >
          {/* Glass morphism background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-white/40 to-white/20 dark:from-gray-900/60 dark:via-gray-900/40 dark:to-gray-900/20" />

          <div className="relative px-6 py-5">
            <div className="flex items-center gap-4">
              {/* Back Button */}
              {onBack && (
                <motion.button
                  onClick={onBack}
                  className="px-6 py-3 rounded-2xl font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  whileHover={{ scale: 1.05, x: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {backText}
                </motion.button>
              )}

              {/* Count Badge */}
              {showCount && count > 0 && (
                <motion.div
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                >
                  <motion.div
                    className="w-2 h-2 rounded-full"
                    style={{ background: colors.from }}
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [1, 0.7, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {count} selected
                  </span>
                </motion.div>
              )}

              {/* Continue Button */}
              <motion.button
                onClick={onContinue}
                disabled={!canProceed}
                className="relative flex-1 group overflow-hidden"
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
                onTapStart={() => setIsPressed(true)}
                onTap={() => setIsPressed(false)}
                onTapCancel={() => setIsPressed(false)}
                whileHover={canProceed ? { scale: 1.02 } : {}}
                whileTap={canProceed ? { scale: 0.98 } : {}}
                style={{ scale: buttonScale }}
              >
                {/* Button Background */}
                <div
                  className={`absolute inset-0 rounded-2xl transition-all duration-300 ${
                    canProceed
                      ? 'opacity-100'
                      : 'opacity-40'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
                    boxShadow: canProceed && isHovered
                      ? `0 10px 40px ${colors.glow}, 0 0 0 1px rgba(255,255,255,0.1) inset`
                      : `0 4px 20px ${colors.glow}`,
                  }}
                />

                {/* Shimmer Effect */}
                {canProceed && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    animate={{
                      x: isHovered ? ['-100%', '200%'] : '-100%',
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: isHovered ? Infinity : 0,
                      ease: 'linear',
                    }}
                  />
                )}

                {/* Ripple Effect on Press */}
                {isPressed && canProceed && (
                  <motion.div
                    className="absolute inset-0 bg-white/30 rounded-2xl"
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.6 }}
                  />
                )}

                {/* Button Content */}
                <div className="relative flex items-center justify-center gap-3 px-8 py-4">
                  <motion.span
                    className="text-lg font-semibold text-white"
                    animate={{
                      x: isHovered && canProceed ? -4 : 0,
                    }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  >
                    {continueText}
                  </motion.span>
                  
                  <motion.div
                    animate={{
                      x: isHovered && canProceed ? 4 : 0,
                      rotate: isHovered && canProceed ? 0 : -45,
                    }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  >
                    {isLastStep ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <ArrowRight className="w-5 h-5 text-white" />
                    )}
                  </motion.div>
                </div>

                {/* Glow Effect */}
                {canProceed && isHovered && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl"
                    style={{
                      background: `radial-gradient(circle at center, ${colors.glow}, transparent 70%)`,
                      filter: 'blur(20px)',
                    }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1.2 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </motion.button>
            </div>

            {/* Helper Text */}
            {!canProceed && (
              <motion.p
                className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {showCount && count === 0
                  ? 'Select at least one item to continue'
                  : 'Complete the required fields to continue'}
              </motion.p>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
