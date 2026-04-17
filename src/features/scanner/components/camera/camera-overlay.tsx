'use client';

/**
 * Camera Overlay Component
 * QR detection brackets, scan line, and visual feedback
 */

import { useEffect, useState } from 'react';
import { Point } from '@/lib/scanner/types';
import { motion, AnimatePresence } from 'framer-motion';

interface CameraOverlayProps {
  corners: Point[];
  mode: 'single' | 'multi';
  isScanning: boolean;
}

export default function CameraOverlay({
  corners,
  mode,
  isScanning
}: CameraOverlayProps) {
  const [scanLinePosition, setScanLinePosition] = useState(0);

  // Animate scan line
  useEffect(() => {
    if (!isScanning) return;

    const interval = setInterval(() => {
      setScanLinePosition(prev => (prev + 2) % 100);
    }, 20);

    return () => clearInterval(interval);
  }, [isScanning]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Scan line */}
      {isScanning && corners.length === 0 && (
        <motion.div
          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-yellow-400 to-transparent"
          style={{
            top: `${scanLinePosition}%`,
            boxShadow: '0 0 10px rgba(250, 204, 21, 0.5)'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}

      {/* Sweep mode beam */}
      {isScanning && mode === 'multi' && corners.length === 0 && (
        <motion.div
          className="absolute left-0 right-0 h-10 bg-gradient-to-b from-yellow-400/20 via-yellow-400/10 to-transparent"
          style={{
            top: `${scanLinePosition}%`
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}

      {/* QR corner brackets */}
      <AnimatePresence>
        {corners.length >= 4 && (
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Draw dotted lines connecting corners */}
            <motion.polyline
              points={corners.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="white"
              strokeWidth="0.2"
              strokeDasharray="1,1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Draw corner dots */}
            {corners.map((corner, index) => (
              <motion.g key={index}>
                {/* Pulsing ring */}
                <motion.circle
                  cx={corner.x}
                  cy={corner.y}
                  r="1.5"
                  fill="none"
                  stroke="white"
                  strokeWidth="0.2"
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 0.2, 0.5]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                />
                {/* Center dot */}
                <motion.circle
                  cx={corner.x}
                  cy={corner.y}
                  r="0.8"
                  fill="white"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                />
              </motion.g>
            ))}

            {/* Corner brackets */}
            {corners.map((corner, index) => (
              <motion.g
                key={`bracket-${index}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
              >
                {/* Top-left bracket */}
                {index === 0 && (
                  <>
                    <line
                      x1={corner.x - 2}
                      y1={corner.y}
                      x2={corner.x}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                    <line
                      x1={corner.x}
                      y1={corner.y - 2}
                      x2={corner.x}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                  </>
                )}
                {/* Top-right bracket */}
                {index === 1 && (
                  <>
                    <line
                      x1={corner.x}
                      y1={corner.y}
                      x2={corner.x + 2}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                    <line
                      x1={corner.x}
                      y1={corner.y - 2}
                      x2={corner.x}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                  </>
                )}
                {/* Bottom-right bracket */}
                {index === 2 && (
                  <>
                    <line
                      x1={corner.x}
                      y1={corner.y}
                      x2={corner.x + 2}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                    <line
                      x1={corner.x}
                      y1={corner.y}
                      x2={corner.x}
                      y2={corner.y + 2}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                  </>
                )}
                {/* Bottom-left bracket */}
                {index === 3 && (
                  <>
                    <line
                      x1={corner.x - 2}
                      y1={corner.y}
                      x2={corner.x}
                      y2={corner.y}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                    <line
                      x1={corner.x}
                      y1={corner.y}
                      x2={corner.x}
                      y2={corner.y + 2}
                      stroke="white"
                      strokeWidth="0.3"
                    />
                  </>
                )}
              </motion.g>
            ))}
          </svg>
        )}
      </AnimatePresence>

      {/* Center guide frame (when no QR detected) */}
      {isScanning && corners.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-64 h-64 border-2 border-white/30 rounded-2xl">
            {/* Corner decorations */}
            <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-2xl" />
            <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-2xl" />
            <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-2xl" />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-2xl" />

            {/* Center text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-white text-sm font-medium text-center px-4">
                {mode === 'single' ? 'ضع البطاقة في الإطار' : 'امسح الفصل بالكاميرا'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
