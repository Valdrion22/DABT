'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, PanInfo } from 'framer-motion';
import { User, Users, Scan, ScanLine } from 'lucide-react';
import type { ScanType } from '@/features/scanner/lib/mode-config';

interface AttendanceModeSwitcherProps {
  currentMode: ScanType;
  onModeChange: (mode: ScanType) => void;
  locale: 'en' | 'ar';
}

const MODES = [
  { 
    value: 'single' as ScanType, 
    labelEn: 'Single', 
    labelAr: 'فردي', 
    Icon: ScanLine,
    descEn: 'One at a time',
    descAr: 'واحد تلو الآخر',
    color: 'from-blue-500 to-cyan-500'
  },
  { 
    value: 'multi' as ScanType, 
    labelEn: 'Multi', 
    labelAr: 'متعدد', 
    Icon: Scan,
    descEn: 'Scan multiple',
    descAr: 'مسح متعدد',
    color: 'from-purple-500 to-pink-500'
  },
];

export function AttendanceModeSwitcher({
  currentMode,
  onModeChange,
  locale,
}: AttendanceModeSwitcherProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredMode, setHoveredMode] = useState<ScanType | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const isRTL = locale === 'ar';

  const currentIndex = MODES.findIndex(m => m.value === currentMode);
  const currentModeData = MODES[currentIndex];

  // Drag threshold to trigger expand
  const DRAG_THRESHOLD = 12;

  const handleDragStart = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleDrag = useCallback((_: any, info: PanInfo) => {
    const dist = Math.abs(info.offset.x) + Math.abs(info.offset.y);
    if (dist > DRAG_THRESHOLD && !isExpanded) {
      setIsExpanded(true);
      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(10);
      }
    }
  }, [isExpanded]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    dragX.set(0);
  }, [dragX]);

  const handleModeSelect = useCallback((mode: ScanType) => {
    if (mode !== currentMode) {
      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(20);
      }
      onModeChange(mode);
    }
    setIsExpanded(false);
  }, [onModeChange, currentMode]);

  // Close on outside click
  useEffect(() => {
    if (!isExpanded) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [isExpanded]);

  return (
    <div className="relative" ref={containerRef}>
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            style={{ x: dragX }}
            className="relative h-11 px-5 rounded-[14px] bg-white/[0.08] backdrop-blur-2xl border border-white/[0.12] flex items-center gap-2.5 cursor-grab active:cursor-grabbing select-none touch-none overflow-hidden"
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
          >
            {/* Animated gradient background */}
            <motion.div
              className={`absolute inset-0 bg-gradient-to-r ${currentModeData.color} opacity-10`}
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              style={{ backgroundSize: '200% 200%' }}
            />

            {/* Subtle inner glow */}
            <div className="absolute inset-0 rounded-[14px] bg-gradient-to-b from-white/[0.06] to-transparent pointer-events-none" />

            {/* Icon with pulse animation */}
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <currentModeData.Icon className="w-4 h-4 text-white/90 relative z-10" strokeWidth={2.5} />
            </motion.div>

            <span className="text-[13px] font-bold text-white/90 tracking-wide relative z-10">
              {currentModeData[isRTL ? 'labelAr' : 'labelEn']}
            </span>

            {/* Drag hint - animated dots */}
            <motion.div 
              className="flex gap-[3px] ml-1 relative z-10"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.div 
                className="w-[3px] h-[3px] rounded-full bg-white/40"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
              />
              <motion.div 
                className="w-[3px] h-[3px] rounded-full bg-white/40"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              />
              <motion.div 
                className="w-[3px] h-[3px] rounded-full bg-white/40"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.92, width: 120 }}
            animate={{ opacity: 1, scale: 1, width: 'auto' }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="relative flex items-center gap-1.5 p-1.5 rounded-[16px] bg-white/[0.08] backdrop-blur-2xl border border-white/[0.12]"
          >
            {/* Inner glow */}
            <div className="absolute inset-0 rounded-[16px] bg-gradient-to-b from-white/[0.06] to-transparent pointer-events-none" />

            {MODES.map((mode, i) => {
              const isSelected = mode.value === currentMode;
              const isHovered = hoveredMode === mode.value;
              
              return (
                <motion.button
                  key={mode.value}
                  initial={{ opacity: 0, x: isRTL ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleModeSelect(mode.value)}
                  onHoverStart={() => setHoveredMode(mode.value)}
                  onHoverEnd={() => setHoveredMode(null)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    relative h-10 px-5 rounded-[12px] flex items-center gap-2 transition-all duration-200 z-10 overflow-hidden
                    ${isSelected
                      ? 'text-white'
                      : 'text-white/60 hover:text-white/90'
                    }
                  `}
                >
                  {/* Selected indicator with gradient */}
                  {isSelected && (
                    <motion.div
                      layoutId="mode-pill"
                      className={`absolute inset-0 rounded-[12px] bg-gradient-to-br ${mode.color} shadow-lg`}
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    >
                      {/* Shine effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{ x: ['-200%', '200%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      />
                    </motion.div>
                  )}

                  {/* Hover background */}
                  {!isSelected && isHovered && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 rounded-[12px] bg-white/10"
                    />
                  )}

                  <mode.Icon 
                    className="w-4 h-4 relative z-10" 
                    strokeWidth={isSelected ? 2.5 : 2} 
                  />
                  <div className="flex flex-col items-start relative z-10">
                    <span className="text-[13px] font-bold leading-none">
                      {mode[isRTL ? 'labelAr' : 'labelEn']}
                    </span>
                    {isSelected && (
                      <motion.span
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[9px] font-medium opacity-80 leading-none mt-0.5"
                      >
                        {mode[isRTL ? 'descAr' : 'descEn']}
                      </motion.span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
