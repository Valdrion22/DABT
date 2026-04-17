/**
 * Single/Multi mode toggle (iOS-style segmented control)
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Scan, Grid3x3 } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { ScanType } from '../lib/mode-config';

interface ModeToggleProps {
  value: ScanType;
  onChange: (value: ScanType) => void;
  locale: 'en' | 'ar';
}

export function ModeToggle({ value, onChange, locale }: ModeToggleProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const labels = {
    single: { en: 'Single', ar: 'فردي' },
    multi: { en: 'Multi', ar: 'متعدد' },
  };

  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => setIsExpanded(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isExpanded]);

  const handleToggle = () => {
    if (!isExpanded) {
      setIsExpanded(true);
    }
  };

  const handleSelect = (newValue: ScanType) => {
    onChange(newValue);
    setIsExpanded(false);
  };

  return (
    <div className="flex justify-center">
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.button
            key="collapsed"
            onClick={handleToggle}
            className="flex items-center gap-2 rounded-[14px] px-4 py-2.5 transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--bg-muted)',
            }}
            initial={{ width: 'auto' }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
          >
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
