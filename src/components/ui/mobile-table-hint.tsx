'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileTableHintProps {
  /** Show hint only on mobile */
  showOnMobile?: boolean;
  /** Auto-hide after X seconds */
  autoHideDuration?: number;
  /** Storage key for "don't show again" */
  storageKey?: string;
}

/**
 * Mobile Table Swipe Hint
 * Shows users they can swipe tables horizontally on mobile
 */
export function MobileTableHint({
  showOnMobile = true,
  autoHideDuration = 5000,
  storageKey = 'mobile-table-hint-dismissed',
}: MobileTableHintProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Check if hint was dismissed
    const dismissed = localStorage.getItem(storageKey);
    
    if (!dismissed && window.innerWidth < 768) {
      setIsVisible(true);
      
      // Auto-hide after duration
      if (autoHideDuration > 0) {
        const timer = setTimeout(() => {
          setIsVisible(false);
        }, autoHideDuration);
        
        return () => {
          clearTimeout(timer);
          window.removeEventListener('resize', checkMobile);
        };
      }
    }
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, [autoHideDuration, storageKey]);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem(storageKey, 'true');
  };

  if (!showOnMobile || !isMobile) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mb-3 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 p-4 shadow-lg"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Animated swipe icon */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <motion.div
                  animate={{ x: [-8, 8, -8] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </motion.div>
                <motion.div
                  animate={{ x: [8, -8, 8] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </motion.div>
              </div>
              
              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white" dir="rtl">
                  اسحب الجدول يمينًا ويسارًا لعرض باقي البيانات
                </p>
                <p className="text-xs text-white/80 mt-0.5" dir="ltr">
                  Swipe the table left and right to view more data
                </p>
              </div>
            </div>
            
            {/* Dismiss button */}
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 p-1 hover:bg-white/20 rounded-full transition-colors"
              aria-label="Dismiss hint"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Scroll Gradient Indicators
 * Shows visual indicators when table can scroll
 */
export function TableScrollGradients({ containerId }: { containerId: string }) {
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const checkScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setShowLeft(scrollLeft > 10);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 10);
    };

    checkScroll();
    container.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);

    return () => {
      container.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [containerId]);

  return (
    <>
      {/* Left gradient */}
      <AnimatePresence>
        {showLeft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Right gradient */}
      <AnimatePresence>
        {showRight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}
