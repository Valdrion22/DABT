/**
 * Single/Multi mode toggle (iOS-style segmented control)
 * Features drag-to-expand interaction
 */

import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Scan, Grid3x3 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import type { ScanType } from '../lib/mode-config';

interface ModeToggleProps {
  value: ScanType;
  onChange: (value: ScanType) => void;
  locale: 'en' | 'ar';
}

export function ModeToggle({ value, onChange, locale }: ModeToggleProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragX = useMotionValue(0);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const labels = {
    single: { en: 'Single', ar: 'فردي' },
    multi: { en: 'Multi', ar: 'متعدد' },
  };

  // Transform drag distance to opacity for visual feedback
  const dragOpacity = useTransform(dragX, [0, 50], [0, 0.3]);

  useEffect(() => {
    if (isExpanded && !isDragging) {
      const timer = setTimeout(() => setIsExpanded(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isExpanded, isDragging]);

  const handleToggle = () => {
    if (!isExpanded) {
      setIsExpanded(true);
    }
  };

  const handleSelect = (newValue: ScanType) => {
    onChange(newValue);
    setIsExpanded(false);
  };

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDrag = (_event: any, info: { offset: { x: number } }) => {
    // Expand when dragged right more than 30px
    if (info.offset.x > 30 && !isExpanded) {
      setIsExpanded(true);
      setIsDragging(false);
      dragX.set(0);
    }
  };

  const handleDragEnd = (_event: any, info: { offset: { x: number } }) => {
    setIsDragging(false);
    
    // Expand if dragged right more than 30px
    if (info.offset.x > 30 && !isExpanded) {
      setIsExpanded(true);
    }
    
    // Reset drag position
    dragX.set(0);
  };

  return (
    <div className="flex justify-center">
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.button
            key="collapsed"
            ref={buttonRef}
            onClick={handleToggle}
            drag="x"
            dragConstraints={{ left: 0, right: 100 }}
            dragElastic={0.2}
            dragMomentum={false}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            style={{ x: dragX }}
            className="relative flex items-center gap-2 rounded-[14px] px-4 py-2.5 transition-transform active:scale-95 cursor-grab active:cursor-grabbing"
            initial={{ width: 'auto' }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
          >
            {/* Background layer */}
            <div
              className="absolute inset-0 rounded-[14px]"
              style={{
                backgroundColor: 'var(--bg-muted)',
              }}
            />
            
            {/* Drag hint overlay */}
            <motion.div
              className="absolute inset-0 rounded-[14px] pointer-events-none"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                opacity: dragOpacity,
              }}
            />
            
            {/* Content */}
            <div className="relative flex items-center gap-2">
              {value === 'single' ? (
                <Scan className="h-5 w-5" style={{ color: 'var(--text-primary)' }} />
              ) : (
                <Grid3x3 className="h-5 w-5" style={{ color: 'var(--text-primary)' }} />
              )}
              <span
                className="text-base font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {labels[value][locale]}
              </span>
              
              {/* Drag indicator dots */}
              {!isDragging && (
                <div className="flex gap-0.5 ml-1">
                  <div className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--text-tertiary)', opacity: 0.4 }} />
                  <div className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--text-tertiary)', opacity: 0.4 }} />
                  <div className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--text-tertiary)', opacity: 0.4 }} />
                </div>
              )}
            </div>
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            role="radiogroup"
            className="relative flex gap-1 rounded-[14px] p-1"
            style={{
              backgroundColor: 'var(--bg-muted)',
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 26,
            }}
          >
            {(['single', 'multi'] as const).map((option) => (
              <button
                key={option}
                role="radio"
                aria-checked={value === option}
                onClick={() => handleSelect(option)}
                className="relative z-10 flex items-center gap-2 rounded-[10px] px-4 py-2 transition-colors"
              >
                {option === 'single' ? (
                  <Scan
                    className="h-5 w-5"
                    style={{
                      color:
                        value === option
                          ? 'var(--text-primary)'
                          : 'var(--text-tertiary)',
                    }}
                  />
                ) : (
                  <Grid3x3
                    className="h-5 w-5"
                    style={{
                      color:
                        value === option
                          ? 'var(--text-primary)'
                          : 'var(--text-tertiary)',
                    }}
                  />
                )}
                <span
                  className="text-base font-medium"
                  style={{
                    color:
                      value === option
                        ? 'var(--text-primary)'
                        : 'var(--text-tertiary)',
                  }}
                >
                  {labels[option][locale]}
                </span>
              </button>
            ))}

            {/* Sliding thumb */}
            <motion.div
              className="absolute inset-y-1 rounded-[10px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'var(--shadow-sm)',
              }}
              initial={false}
              animate={{
                x: value === 'single' ? 4 : '100%',
                width: 'calc(50% - 8px)',
              }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 26,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
