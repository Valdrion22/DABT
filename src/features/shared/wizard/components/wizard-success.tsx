'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, Trophy, Zap, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';

interface WizardSuccessProps {
  title: string;
  message: string;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  points?: number;
  streak?: number;
  onComplete: () => void;
  onRepeat?: () => void;
  completeBtnText?: string;
  repeatBtnText?: string;
  showConfetti?: boolean;
  children?: React.ReactNode;
}

const accentColors = {
  orange: {
    from: '#FF9500',
    via: '#FF6B00',
    to: '#FF3B00',
    light: '#FFF3E0',
  },
  purple: {
    from: '#A855F7',
    via: '#9333EA',
    to: '#7E22CE',
    light: '#F3E8FF',
  },
  green: {
    from: '#10B981',
    via: '#059669',
    to: '#047857',
    light: '#D1FAE5',
  },
  red: {
    from: '#EF4444',
    via: '#DC2626',
    to: '#B91C1C',
    light: '#FEE2E2',
  },
  blue: {
    from: '#3B82F6',
    via: '#2563EB',
    to: '#1D4ED8',
    light: '#DBEAFE',
  },
};

export function WizardSuccess({
  title,
  message,
  accentColor = 'green',
  points,
  streak,
  onComplete,
  onRepeat,
  completeBtnText = 'Done',
  repeatBtnText = 'Record Another',
  showConfetti = true,
  children,
}: WizardSuccessProps) {
  const colors = accentColors[accentColor];
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Trigger confetti
    if (showConfetti) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.6 },
          colors: [colors.from, colors.via, colors.to],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.6 },
          colors: [colors.from, colors.via, colors.to],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }

    // Show content after animation
    setTimeout(() => setShowContent(true), 500);
  }, [showConfetti, colors]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        {/* Success Icon */}
        <motion.div
          className="relative mx-auto w-32 h-32 mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: 'spring',
            damping: 15,
            stiffness: 200,
            delay: 0.2,
          }}
        >
          {/* Glow Effect */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, ${colors.from}, transparent 70%)`,
              filter: 'blur(30px)',
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Icon Container */}
          <motion.div
            className="relative w-full h-full rounded-full flex items-center justify-center shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
            }}
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Check className="w-16 h-16 text-white" strokeWidth={3} />

            {/* Sparkles */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  top: '50%',
                  left: '50%',
                }}
                initial={{ scale: 0, x: 0, y: 0 }}
                animate={{
                  scale: [0, 1, 0],
                  x: Math.cos((i * Math.PI * 2) / 8) * 80,
                  y: Math.sin((i * Math.PI * 2) / 8) * 80,
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: 'easeOut',
                }}
              >
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </motion.div>
            ))}
          </motion.div>

          {/* Pulse Rings */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border-4"
              style={{
                borderColor: colors.from,
              }}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{
                scale: [1, 2, 2],
                opacity: [0.6, 0, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.4,
                ease: 'easeOut',
              }}
            />
          ))}
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {title}
        </motion.h2>

        {/* Message */}
        <motion.p
          className="text-lg text-gray-600 dark:text-gray-400 text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {message}
        </motion.p>

        {/* Stats Cards */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              className="grid grid-cols-2 gap-4 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.6 }}
            >
              {/* Points Card */}
              {points !== undefined && (
                <motion.div
                  className="relative overflow-hidden rounded-3xl p-6 shadow-xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.light}, white)`,
                  }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                >
                  <motion.div
                    className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20"
                    style={{ background: colors.from }}
                    animate={{
                      scale: [1, 1.5, 1],
                      rotate: [0, 180, 360],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                  
                  <div className="relative">
                    <Zap className="w-8 h-8 mb-2" style={{ color: colors.from }} />
                    <div className="text-3xl font-bold mb-1" style={{ color: colors.from }}>
                      +{points}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Points Earned
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Streak Card */}
              {streak !== undefined && (
                <motion.div
                  className="relative overflow-hidden rounded-3xl p-6 shadow-xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.light}, white)`,
                  }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                >
                  <motion.div
                    className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20"
                    style={{ background: colors.via }}
                    animate={{
                      scale: [1, 1.5, 1],
                      rotate: [360, 180, 0],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                  
                  <div className="relative">
                    <Trophy className="w-8 h-8 mb-2" style={{ color: colors.via }} />
                    <div className="text-3xl font-bold mb-1" style={{ color: colors.via }}>
                      {streak}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Day Streak 🔥
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Content */}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mb-8"
          >
            {children}
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          className="flex flex-col gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {/* Primary Button */}
          <motion.button
            onClick={onComplete}
            className="relative group overflow-hidden rounded-2xl px-8 py-4 text-lg font-semibold text-white shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
            }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
            <span className="relative">{completeBtnText}</span>
          </motion.button>

          {/* Secondary Button */}
          {onRepeat && (
            <motion.button
              onClick={onRepeat}
              className="px-8 py-4 text-lg font-semibold rounded-2xl border-2 transition-colors"
              style={{
                borderColor: colors.from,
                color: colors.from,
              }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              {repeatBtnText}
            </motion.button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
