/**
 * QR code detection corner markers
 */

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Corner {
  x: number;
  y: number;
}

interface CornerMarkersProps {
  corners: Corner[] | null;
  isDuplicate: boolean;
  scanType: 'single' | 'multi';
}

export function CornerMarkers({
  corners,
  isDuplicate,
  scanType,
}: CornerMarkersProps) {
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (isDuplicate) {
      setShowFlash(true);
      const timer = setTimeout(() => setShowFlash(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isDuplicate]);

  if (!corners || corners.length !== 4) return null;

  const fadeOutDuration = scanType === 'multi' ? 0.3 : 1.0;

  return (
    <>
      {corners.map((corner, index) => (
        <motion.div
          key={index}
          className="pointer-events-none absolute"
          style={{
            left: `${corner.x}%`,
            top: `${corner.y}%`,
            width: 24,
            height: 24,
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: showFlash ? 1 : [0, 1, 1, 0],
            scale: showFlash ? 1.2 : [0.8, 1.1, 1, 1],
          }}
          transition={{
            duration: showFlash ? 0.12 : scanType === 'multi' ? 0.42 : 0.22,
            ease: [0.22, 1, 0.36, 1],
            times: showFlash ? undefined : [0, 0.3, 0.5, 1],
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Top-left L bracket */}
            {index === 0 && (
              <path
                d="M 3 8 L 3 3 L 8 3"
                stroke={showFlash ? 'white' : 'var(--mode-active)'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {/* Top-right L bracket */}
            {index === 1 && (
              <path
                d="M 16 3 L 21 3 L 21 8"
                stroke={showFlash ? 'white' : 'var(--mode-active)'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {/* Bottom-right L bracket */}
            {index === 2 && (
              <path
                d="M 21 16 L 21 21 L 16 21"
                stroke={showFlash ? 'white' : 'var(--mode-active)'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {/* Bottom-left L bracket */}
            {index === 3 && (
              <path
                d="M 8 21 L 3 21 L 3 16"
                stroke={showFlash ? 'white' : 'var(--mode-active)'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </motion.div>
      ))}
    </>
  );
}
