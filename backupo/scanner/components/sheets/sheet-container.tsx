/**
 * Sheet Container
 * Reusable bottom sheet with drag gestures and spring animations
 */

'use client';

import { motion, PanInfo, useAnimation } from 'framer-motion';
import { useEffect, useRef } from 'react';

export interface SheetContainerProps {
  isOpen: boolean;
  onClose: () => void;
  initialHeight?: 'peek' | 'half' | 'full';
  children: React.ReactNode;
  className?: string;
}

const HEIGHT_MAP = {
  peek: '20%',
  half: '50%',
  full: '90%',
};

export function SheetContainer({
  isOpen,
  onClose,
  initialHeight = 'half',
  children,
  className = '',
}: SheetContainerProps) {
  const controls = useAnimation();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      controls.start({
        y: 0,
        opacity: 1,
        transition: {
          type: 'spring',
          damping: 30,
          stiffness: 500,
          mass: 0.5,
        },
      });
    } else {
      controls.start({
        y: '100%',
        opacity: 0,
        transition: {
          type: 'spring',
          damping: 30,
          stiffness: 500,
          mass: 0.5,
        },
      });
    }
  }, [isOpen, controls]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = window.innerHeight * 0.25;
    
    if (info.offset.y > threshold) {
      onClose();
    } else {
      controls.start({
        y: 0,
        transition: {
          type: 'spring',
          damping: 30,
          stiffness: 500,
          mass: 0.5,
        },
      });
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpen ? 1 : 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-md z-40"
        style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
      />

      {/* Sheet */}
      <motion.div
        ref={sheetRef}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.15 }}
        onDragEnd={handleDragEnd}
        animate={controls}
        initial={{ y: '100%', opacity: 0 }}
        className={`fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-2xl rounded-t-[2rem] shadow-2xl z-50 border-t border-zinc-200/50 ${className}`}
        style={{
          height: HEIGHT_MAP[initialHeight],
          maxHeight: '90vh',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-4 pb-2">
          <div className="w-10 h-1 bg-zinc-300 rounded-full" />
        </div>

        {/* Content */}
        <div className="overflow-y-auto scrollbar-hide h-[calc(100%-2.5rem)] px-5 pb-safe">
          {children}
        </div>
      </motion.div>
    </>
  );
}
