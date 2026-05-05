'use client';

/**
 * Mobile Table Wrapper
 * Wraps tables with horizontal scroll and swipe hint for mobile
 */

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/language-context';

import { useTranslation } from '@/lib/i18n';
interface MobileTableWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileTableWrapper({
  children,
  className = '',
}: MobileTableWrapperProps) {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';
  const [showHint, setShowHint] = useState(true);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    
    if (isRTL) {
      // RTL scroll behavior varies by browser
      setCanScrollLeft(Math.abs(scrollLeft) < scrollWidth - clientWidth - 10);
      setCanScrollRight(Math.abs(scrollLeft) > 10);
    } else {
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    
    const handleScroll = () => {
      checkScroll();
      setShowHint(false);
    };

    const scrollEl = scrollRef.current;
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll);
      window.addEventListener('resize', checkScroll);
    }

    return () => {
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('resize', checkScroll);
    };
  }, [isRTL]);

  // Hide hint after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Swipe Hint - Mobile Only */}
      {showHint && (canScrollLeft || canScrollRight) && (
        <div className="lg:hidden mb-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2 text-sm text-blue-700">
          <div className="flex items-center gap-1">
            {isRTL ? (
              <>
                <ChevronRight className="w-4 h-4 animate-pulse" />
                <ChevronLeft className="w-4 h-4 animate-pulse" />
              </>
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 animate-pulse" />
                <ChevronRight className="w-4 h-4 animate-pulse" />
              </>
            )}
          </div>
          <span className="flex-1">
            {t.common.swipe_the_table_left_and}
          </span>
        </div>
      )}

      {/* Scrollable Table Container */}
      <div className="relative">
        {/* Left Scroll Indicator */}
        {canScrollLeft && (
          <div className={`hidden lg:block absolute ${t.common.start0} top-0 bottom-0 w-8 bg-gradient-to-${isRTL ? 'l' : 'r'} from-white to-transparent pointer-events-none z-10`} />
        )}

        {/* Right Scroll Indicator */}
        {canScrollRight && (
          <div className={`hidden lg:block absolute ${t.common.end0} top-0 bottom-0 w-8 bg-gradient-to-${isRTL ? 'r' : 'l'} from-white to-transparent pointer-events-none z-10`} />
        )}

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e1 #f1f5f9',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
