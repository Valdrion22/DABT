'use client';

import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

interface Props {
  onDone: () => void;
}

export function BehaviorWizardComplete({ onDone }: Props) {
  useEffect(() => {
    // Trigger confetti animation
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#8B5CF6', '#A78BFA', '#C4B5FD'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#8B5CF6', '#A78BFA', '#C4B5FD'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gradient-to-br from-purple-50 via-white to-purple-50">
      <div className="flex-1 flex items-center justify-center p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-md w-full space-y-6 md:space-y-8 text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="flex justify-center"
          >
            <div className="relative">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center shadow-2xl shadow-purple-500/50">
                <svg className="w-12 h-12 md:w-16 md:h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <motion.div
                className="absolute inset-0 rounded-full bg-purple-500"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
          </motion.div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-2 md:space-y-3"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900">Incident recorded!</h1>
            <p className="text-base md:text-lg text-zinc-600 px-4">
              The behavior has been logged and relevant parties notified automatically.
            </p>
          </motion.div>

          {/* Points Earned */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="inline-flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-2xl md:rounded-[20px] bg-gradient-to-br from-purple-100 to-purple-200 border border-purple-300"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-purple-500 flex items-center justify-center">
              <svg className="w-5 h-5 md:w-6 md:h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-left">
              <div className="text-xl md:text-2xl font-bold text-purple-900">+25 Thank You Points</div>
              <div className="text-xs md:text-sm text-purple-700">Total today: 75 Points</div>
            </div>
          </motion.div>

          {/* Streak Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="p-3 md:p-4 rounded-2xl md:rounded-[20px] bg-gradient-to-r from-purple-600 to-purple-500 text-white flex items-center gap-3 md:gap-4"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 flex items-center justify-center text-xl md:text-2xl">
              🔥
            </div>
            <div className="text-left flex-1">
              <div className="text-base md:text-lg font-bold">5-day reporting streak!</div>
              <div className="text-xs md:text-sm opacity-90">You're building a complete behavioral record</div>
            </div>
          </motion.div>

          {/* Time Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-purple-100 border border-purple-300"
          >
            <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-purple-500 flex items-center justify-center">
              <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <span className="text-xs md:text-sm font-bold text-purple-800">Logged in 0:23</span>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="space-y-3 pt-4"
          >
            <button
              onClick={onDone}
              className="w-full py-3 md:py-4 rounded-2xl md:rounded-[18px] bg-gradient-to-r from-purple-600 to-purple-500 text-white font-bold text-base md:text-lg shadow-xl shadow-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/40 hover:-translate-y-0.5 transition-all"
            >
              Record another incident
            </button>
            
            <button
              onClick={onDone}
              className="w-full py-2.5 md:py-3 rounded-2xl md:rounded-[18px] bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-semibold transition-colors"
            >
              Back to Dashboard
            </button>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-xs md:text-sm text-zinc-500"
          >
            Student and admin have been notified via WhatsApp
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
