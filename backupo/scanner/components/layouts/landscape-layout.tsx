'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface LandscapeLayoutProps {
  cameraViewport: ReactNode;
  studentList: ReactNode;
  dockBar: ReactNode;
  isLandscape: boolean;
}

/**
 * Landscape Layout
 * 
 * Split layout for tablet/landscape mode:
 * - Camera: left 60% of screen
 * - Student list: right 40% of screen
 * - Dock bar: bottom (full width)
 * 
 * Perfect for mount mode (scanner on stand)
 */
export function LandscapeLayout({
  cameraViewport,
  studentList,
  dockBar,
  isLandscape,
}: LandscapeLayoutProps) {
  if (!isLandscape) {
    // Portrait mode: return normal layout
    return (
      <div className="flex h-full flex-col">
        <div className="flex-1">{cameraViewport}</div>
        <div className="shrink-0">{dockBar}</div>
      </div>
    );
  }

  // Landscape mode: split layout
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Camera viewport - 60% */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-[3] border-r border-zinc-200"
        >
          {cameraViewport}
        </motion.div>

        {/* Student list - 40% */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex-[2] overflow-y-auto scrollbar-hide bg-zinc-50"
        >
          <div className="h-full p-4">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900" dir="rtl">
              قائمة الطلاب
            </h2>
            {studentList}
          </div>
        </motion.div>
      </div>

      {/* Dock bar - full width */}
      <div className="shrink-0">{dockBar}</div>
    </div>
  );
}

/**
 * Hook to detect landscape orientation
 */
export function useOrientation() {
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      // Consider landscape if:
      // 1. Width > height (actual landscape)
      // 2. Width > 768px (tablet size)
      const landscape =
        window.innerWidth > window.innerHeight && window.innerWidth > 768;
      setIsLandscape(landscape);
    };

    // Check on mount
    checkOrientation();

    // Listen for resize
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  return isLandscape;
}

// Add missing import
import { useEffect, useState } from 'react';
