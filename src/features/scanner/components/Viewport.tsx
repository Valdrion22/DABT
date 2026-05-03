/**
 * Camera viewport container
 */

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { CameraState } from '../hooks/useCamera';

interface ViewportProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraState: CameraState;
  isDetecting: boolean;
  children?: React.ReactNode;
}

export function Viewport({
  videoRef,
  cameraState,
  isDetecting,
  children,
}: ViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={containerRef}
      className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden"
      style={{
        borderRadius: 'var(--radius-viewport)',
        backgroundColor: 'var(--bg-viewport)',
      }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {/* Border glow on detection */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-[20px]"
        style={{
          border: isDetecting
            ? '2px solid var(--mode-active)'
            : '1px solid rgba(255,255,255,0.06)',
          boxShadow: isDetecting ? 'var(--mode-active-glow)' : 'none',
        }}
        animate={{
          opacity: isDetecting ? 1 : 0.6,
        }}
        transition={{ duration: 0.12 }}
      />

      {/* Video element - Always render but hide when not ready for iOS compatibility */}
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        style={{
          display: cameraState === 'ready' ? 'block' : 'none',
          transform: 'scaleX(-1)', // Mirror camera for natural view
        }}
        playsInline
        muted
        autoPlay
        webkit-playsinline="true"
      />

      {/* Overlays */}
      {children}
    </motion.div>
  );
}
