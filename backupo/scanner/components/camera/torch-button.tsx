'use client';

import { motion } from 'framer-motion';
import { Zap, ZapOff } from 'lucide-react';

interface TorchButtonProps {
  enabled: boolean;
  autoEnabled?: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * Torch Toggle Button
 * 
 * Shows torch state and allows manual toggle
 * Indicates when torch is auto-enabled due to low light
 */
export function TorchButton({
  enabled,
  autoEnabled = false,
  onToggle,
  className,
}: TorchButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      className={`
        relative flex h-12 w-12 items-center justify-center rounded-full
        transition-colors
        ${enabled 
          ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/50' 
          : 'bg-white/90 text-zinc-700 backdrop-blur-md'
        }
        ${className || ''}
      `}
      aria-label={enabled ? 'إطفاء الفلاش' : 'تشغيل الفلاش'}
    >
      {enabled ? (
        <Zap className="h-5 w-5" fill="currentColor" />
      ) : (
        <ZapOff className="h-5 w-5" />
      )}

      {/* Auto-enabled indicator */}
      {autoEnabled && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white"
        >
          <span className="text-xs font-bold">A</span>
        </motion.div>
      )}

      {/* Pulse ring when enabled */}
      {enabled && (
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 rounded-full bg-yellow-500"
        />
      )}
    </motion.button>
  );
}
