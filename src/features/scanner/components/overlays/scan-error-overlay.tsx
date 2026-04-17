'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { motionVariants } from '@/lib/scanner/animations';

interface ScanErrorOverlayProps {
  message: string | null;
  type?: 'error' | 'warning';
}

/**
 * Scan Error Overlay
 * 
 * Shows error or warning capsules at the top of the screen
 * - Red capsule for errors
 * - Yellow capsule for warnings (already scanned)
 */
export function ScanErrorOverlay({ message, type = 'error' }: ScanErrorOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-20 z-50 flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial="initial"
            animate="animate"
            exit="exit"
            variants={motionVariants.capsule}
            className={`
              flex items-center gap-3 rounded-full px-6 py-3 shadow-lg
              ${type === 'error' 
                ? 'bg-red-500 text-white' 
                : 'bg-yellow-100 text-yellow-900 border border-yellow-300'
              }
            `}
          >
            {type === 'error' ? (
              <svg
                className="h-5 w-5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            )}
            <span className="text-sm font-medium">{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
