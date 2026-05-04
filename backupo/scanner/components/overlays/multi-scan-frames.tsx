'use client';

/**
 * Multi-Scan Frames Component
 * Shows detection frames at actual QR code positions when detected
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Point } from '@/lib/scanner/types';

interface DetectedQR {
  id: string;
  corners: Point[];
  timestamp: number;
}

interface MultiScanFramesProps {
  mode: 'single' | 'multi';
  detectedQRs?: DetectedQR[];
}

export function MultiScanFrames({ mode, detectedQRs = [] }: MultiScanFramesProps) {
  const [activeQRs, setActiveQRs] = useState<DetectedQR[]>([]);

  useEffect(() => {
    if (mode !== 'multi') {
      setActiveQRs([]);
      return;
    }

    // Update active QRs when new ones are detected
    setActiveQRs(detectedQRs);

    // Auto-remove after 2 seconds
    const timers = detectedQRs.map(qr => 
      setTimeout(() => {
        setActiveQRs(prev => prev.filter(q => q.id !== qr.id));
      }, 2000)
    );

    return () => timers.forEach(clearTimeout);
  }, [mode, detectedQRs]);

  if (mode !== 'multi' || activeQRs.length === 0) return null;

  return (
    <div className="multi-scan-frames absolute inset-0 z-15 pointer-events-none">
      <AnimatePresence>
        {activeQRs.map((qr) => {
          // Calculate center position from corners
          const centerX = qr.corners.reduce((sum, p) => sum + p.x, 0) / qr.corners.length;
          const centerY = qr.corners.reduce((sum, p) => sum + p.y, 0) / qr.corners.length;

          return (
            <motion.div
              key={qr.id}
              className="absolute"
              style={{
                left: `${centerX}%`,
                top: `${centerY}%`,
                transform: 'translate(-50%, -50%)',
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 20,
              }}
            >
              {/* Detection frame */}
              <div className="relative w-32 h-32">
                {/* Corner brackets */}
                <motion.div
                  className="absolute top-0 left-0 w-6 h-6 border-t-3 border-l-3 border-green-400 rounded-tl-lg"
                  initial={{ x: -4, y: -4 }}
                  animate={{ x: 0, y: 0 }}
                  transition={{ delay: 0.1 }}
                />
                <motion.div
                  className="absolute top-0 right-0 w-6 h-6 border-t-3 border-r-3 border-green-400 rounded-tr-lg"
                  initial={{ x: 4, y: -4 }}
                  animate={{ x: 0, y: 0 }}
                  transition={{ delay: 0.1 }}
                />
                <motion.div
                  className="absolute bottom-0 left-0 w-6 h-6 border-b-3 border-l-3 border-green-400 rounded-bl-lg"
                  initial={{ x: -4, y: 4 }}
                  animate={{ x: 0, y: 0 }}
                  transition={{ delay: 0.1 }}
                />
                <motion.div
                  className="absolute bottom-0 right-0 w-6 h-6 border-b-3 border-r-3 border-green-400 rounded-br-lg"
                  initial={{ x: 4, y: 4 }}
                  animate={{ x: 0, y: 0 }}
                  transition={{ delay: 0.1 }}
                />

                {/* Pulse effect */}
                <motion.div
                  className="absolute inset-0 border-2 border-green-400 rounded-lg"
                  initial={{ opacity: 0.8 }}
                  animate={{ opacity: 0, scale: 1.2 }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                />

                {/* Checkmark animation */}
                <motion.div
                  className="absolute top-1/2 left-1/2 text-green-400"
                  style={{ transform: 'translate(-50%, -50%)' }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <motion.path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.3, delay: 0.4 }}
                    />
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
