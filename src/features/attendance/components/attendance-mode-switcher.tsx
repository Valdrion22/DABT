'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ZapOff } from 'lucide-react';
import type { ScanType } from '@/features/scanner/lib/mode-config';

interface AttendanceModeSwitcherProps {
  currentMode: ScanType;
  onModeChange: (mode: ScanType) => void;
  locale: 'en' | 'ar';
}

export function AttendanceModeSwitcher({
  currentMode,
  onModeChange,
  locale,
}: AttendanceModeSwitcherProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isRTL = locale === 'ar';
  const modes: { value: ScanType; labelEn: string; labelAr: string; icon: any }[] = [
    { value: 'single', labelEn: 'Single', labelAr: 'فردي', icon: Zap },
    { value: 'multi', labelEn: 'Multi', labelAr: 'متعدد', icon: ZapOff },
  ];

  const currentModeData = modes.find((m) => m.value === currentMode);
  const otherMode = modes.find((m) => m.value !== currentMode);

  // Handle long press start
  const handlePressStart = () => {
    const timer = setTimeout(() => {
      setIsExpanded(true);
    }, 500); // 500ms long press
    setLongPressTimer(timer);
  };

  // Handle long press end
  const handlePressEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  // Handle mode selection
  const handleModeSelect = (mode: ScanType) => {
    onModeChange(mode);
    setIsExpanded(false);
  };

  // Close expanded view when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside as any);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside as any);
    };
  }, [isExpanded]);

  return (
    <div className="relative" ref={containerRef}>
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          /* Collapsed Mode Button */
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onMouseDown={handlePressStart}
            onMouseUp={handlePressEnd}
            onMouseLeave={handlePressEnd}
            onTouchStart={handlePressStart}
            onTouchEnd={handlePressEnd}
            className="relative h-12 px-8 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 hover:bg-white/20 transition-all flex items-center gap-3 group overflow-hidden"
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />

            {/* Icon */}
            {currentModeData && (
              <currentModeData.icon className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
            )}

            {/* Label */}
            <span className="text-white font-bold text-sm tracking-wide">
              {currentModeData?.[isRTL ? 'labelAr' : 'labelEn']}
            </span>

            {/* Long press indicator */}
            <div className="flex gap-0.5">
              <div className="w-1 h-1 rounded-full bg-white/40" />
              <div className="w-1 h-1 rounded-full bg-white/40" />
              <div className="w-1 h-1 rounded-full bg-white/40" />
            </div>
          </motion.button>
        ) : (
          /* Expanded Mode Selector */
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 p-2 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25"
          >
            {modes.map((mode, index) => {
              const isSelected = mode.value === currentMode;
              const Icon = mode.icon;

              return (
                <motion.button
                  key={mode.value}
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleModeSelect(mode.value)}
                  className={`
                    relative h-10 px-6 rounded-xl flex items-center gap-2 transition-all
                    ${
                      isSelected
                        ? 'bg-white text-black shadow-lg'
                        : 'bg-transparent text-white hover:bg-white/10'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-bold text-sm">
                    {mode[isRTL ? 'labelAr' : 'labelEn']}
                  </span>

                  {/* Selection indicator */}
                  {isSelected && (
                    <motion.div
                      layoutId="mode-indicator"
                      className="absolute inset-0 rounded-xl bg-white"
                      style={{ zIndex: -1 }}
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
