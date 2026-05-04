'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { motionVariants } from '@/lib/scanner/animations';
import type { Point } from '@/lib/scanner/animations';

interface FloatingChip {
  id: string;
  name: string;
  position: Point;
}

interface ScanSuccessOverlayProps {
  chips: FloatingChip[];
  onChipComplete?: (id: string) => void;
}

/**
 * Scan Success Overlay
 * 
 * Shows floating student chips in sweep mode
 * Chips appear at scan position and drift upward
 */
export function ScanSuccessOverlay({ 
  chips, 
  onChipComplete 
}: ScanSuccessOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-50">
      <AnimatePresence>
        {chips.map((chip) => (
          <FloatingChipComponent
            key={chip.id}
            chip={chip}
            onComplete={() => onChipComplete?.(chip.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface FloatingChipComponentProps {
  chip: FloatingChip;
  onComplete: () => void;
}

function FloatingChipComponent({ chip, onComplete }: FloatingChipComponentProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={motionVariants.floatingChip}
      onAnimationComplete={onComplete}
      style={{
        position: 'absolute',
        left: chip.position.x,
        top: chip.position.y,
        transform: 'translate(-50%, -50%)',
      }}
      className="flex items-center gap-2 rounded-full bg-green-500 px-4 py-2 text-sm font-medium text-white shadow-lg"
    >
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 13l4 4L19 7"
        />
      </svg>
      <span>{chip.name}</span>
    </motion.div>
  );
}
