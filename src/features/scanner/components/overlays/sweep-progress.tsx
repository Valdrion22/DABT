'use client';

import { motion } from 'framer-motion';
import { motionVariants } from '@/lib/scanner/animations';
import { useEffect, useState } from 'react';

interface SweepProgressProps {
  current: number;
  total: number;
}

/**
 * Sweep Progress Counter
 * 
 * Shows "12/30" counter with pulse animation on increment
 * Positioned at top center of screen
 */
export function SweepProgress({ current, total }: SweepProgressProps) {
  const [shouldPulse, setShouldPulse] = useState(false);
  
  // Trigger pulse animation when current changes
  useEffect(() => {
    if (current > 0) {
      setShouldPulse(true);
      const timer = setTimeout(() => setShouldPulse(false), 300);
      return () => clearTimeout(timer);
    }
  }, [current]);
  
  const percentage = total > 0 ? (current / total) * 100 : 0;
  
  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-40 flex justify-center px-4">
      <motion.div
        animate={shouldPulse ? 'animate' : undefined}
        variants={motionVariants.counterPulse}
        className="flex flex-col items-center gap-2"
      >
        {/* Counter */}
        <div className="flex items-center gap-2 rounded-full bg-white/90 px-6 py-3 shadow-lg backdrop-blur-md">
          <span className="text-2xl font-bold text-zinc-900">
            {current.toLocaleString('ar-SA')}
          </span>
          <span className="text-xl text-zinc-400">/</span>
          <span className="text-xl font-medium text-zinc-600">
            {total.toLocaleString('ar-SA')}
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="h-1 w-32 overflow-hidden rounded-full bg-zinc-200">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>
      </motion.div>
    </div>
  );
}
