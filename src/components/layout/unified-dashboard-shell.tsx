/**
 * Unified Dashboard Shell
 * 
 * Single, consistent layout used by ALL roles (teacher, principal, etc.)
 * Only the content and actions change - the shell stays the same
 * 
 * Features:
 * - Mobile-first responsive design (iOS 17 inspired)
 * - Consistent Quick Actions section across all roles
 * - Language toggle (Arabic RTL / English LTR)
 * - State persistence via URL params + localStorage
 * - Bottom sheet for mobile details
 * - Pull to refresh support
 * - Smooth spring animations
 * - Premium glass morphism design
 * 
 * Design Philosophy:
 * - Same layout structure for all roles
 * - Only buttons, actions, and data scope change
 * - Mobile experience is native-app quality
 * - Large tap targets (min 44x44px)
 * - Thumb-friendly spacing
 * - Swipeable sections
 * 
 * @version 3.0.0 - Enhanced Mobile & State Management
 */

'use client';

import { memo, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {  
  Settings, 
  ChevronDown
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n-stub';

interface QuickAction {
  id: string;
  label: string;
  labelAr: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  color: string;
  bgColor: string;
  onClick: () => void;
  badge?: number;
  subLabel?: string;
  subLabelAr?: string;
  isSeparator?: boolean;
  isMore?: boolean;
}

interface UnifiedDashboardShellProps {
  // Hero section
  greeting: string;
  greetingAr: string;
  subtitle?: string;
  subtitleAr?: string;
  heroMetrics?: ReactNode;
  
  // Quick Actions - UNIFIED DESIGN
  quickActions: QuickAction[];
  
  // Main content
  children: ReactNode;
  
  // Right panel (desktop only, converts to bottom sheet on mobile)
  rightPanel?: ReactNode;
  
  // Mobile bottom sheet content
  bottomSheet?: ReactNode;
  
  // Callbacks
  onRefresh?: () => Promise<void>;
  onSettings?: () => void;
}

export const UnifiedDashboardShell = memo(function UnifiedDashboardShell({
  greeting,
  greetingAr,
  subtitle,
  subtitleAr,
  heroMetrics,
  quickActions,
  children,
  rightPanel,
  bottomSheet,
  onRefresh,
  onSettings
}: UnifiedDashboardShellProps) {
  const { t, language, isRTL } = useTranslation();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showMobile,  setShowMobile] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Pull to refresh handler
  const handleRefresh = useCallback(async () => {
    if (!onRefresh || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [onRefresh, isRefreshing]);

  // Pull to refresh touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const container = scrollContainerRef.current;
    if (container && container.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const container = scrollContainerRef.current;
    if (!container || container.scrollTop > 0 || isRefreshing) return;

    const touchY = e.touches[0].clientY;
    const distance = touchY - touchStartY.current;

    if (distance > 0 && distance < 120) {
      setPullDistance(distance);
    }
  }, [isRefreshing]);

  const handleTouchEnd = useCallback(() => {
    if (pullDistance > 80 && !isRefreshing) {
      handleRefresh();
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, isRefreshing, handleRefresh]);

  // Language toggle
  const _toggleLanguage = useCallback(() => {
    // Language is now controlled by global context via topbar
  }, []);

  // Force re-render when language changes and update document direction
  useEffect(() => {
    // Ensure document direction is set correctly
    if (typeof document !== 'undefined') {
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language, isRTL]);

  return (
    <div 
      ref={scrollContainerRef}
      className="min-h-screen w-full max-w-full bg-slate-50 overflow-x-hidden"
      style={{ overflowY: 'auto' }}
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={language}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull to Refresh Indicator */}
      <AnimatePresence>
        {pullDistance > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-xl shadow-lg border border-slate-200">
              <motion.div
                className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full"
                animate={{ rotate: pullDistance > 80 ? 360 : 0 }}
                transition={{ duration: 0.6, repeat: pullDistance > 80 ? Infinity : 0, ease: 'linear' }}
              />
              <span className="text-sm font-semibold text-slate-900">
                {pullDistance > 80 
                  ? t.common.refresh
                  : (language === 'ar' ? 'اسحب للتحديث' : 'Pull to refresh')
                }
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Refreshing Indicator */}
      {isRefreshing && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white/90 backdrop-blur-xl shadow-lg border border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-semibold text-slate-900">
              {t.common.loading}
            </span>
          </div>
        </div>
      )}

      {/* Main Content - Proper spacing for existing topbar */}
      <div className="w-full pt-6 pb-6 px-4 lg:px-6">
        <div className="max-w-[1800px] mx-auto w-full">
          {/* Hero Section - Premium iOS 17 Style */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
            className="relative w-full overflow-hidden rounded-3xl mb-6 lg:mb-8"
            style={{
              background: 'linear-gradient(135deg, #5B21B6 0%, #7C3AED 50%, #8B5CF6 100%)'
            }}
          >
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 -translate-y-48 translate-x-48 bg-white blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 translate-y-32 -translate-x-32 bg-white blur-3xl" />

            <div className="relative z-10 p-6 lg:p-12">
              <p className="text-xs lg:text-sm font-semibold uppercase tracking-widest mb-3 lg:mb-4 text-purple-200">
                {new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <h1 className="text-2xl lg:text-5xl font-bold text-white mb-3 lg:mb-4 leading-tight">
                {language === 'ar' ? greetingAr : greeting}
              </h1>
              {(subtitle || subtitleAr) && (
                <p className="text-base lg:text-xl text-purple-100 mb-6 lg:mb-8">
                  {language === 'ar' ? subtitleAr : subtitle}
                </p>
              )}

              {/* Hero Metrics */}
              {heroMetrics && (
                <div className="mt-6 lg:mt-8">
                  {heroMetrics}
                </div>
              )}
            </div>
          </motion.section>

          {/* Quick Actions - UNIFIED DESIGN (Same for all roles) */}
          <section className="w-full mb-6 lg:mb-8">
            <h2 className="text-base lg:text-lg font-bold text-slate-900 mb-4 px-1">
              {t.dashboard.quickActions}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4 w-full">
              {quickActions.map((action, index) => {
                // Render separator
                if (action.isSeparator) {
                  return (
                    <div
                      key={action.id}
                      className="col-span-2 sm:col-span-3 md:col-span-3 lg:col-span-6 flex items-center gap-4 my-2"
                    >
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                    </div>
                  );
                }

                // Render more button with special styling
                if (action.isMore) {
                  return (
                    <motion.button
                      key={action.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        duration: 0.4, 
                        delay: 0.05 * index,
                        ease: [0.34, 1.56, 0.64, 1]
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={action.onClick}
                      className="col-span-2 sm:col-span-3 md:col-span-3 lg:col-span-6 group relative flex items-center justify-center gap-3 p-4 rounded-[22px] bg-gradient-to-r from-slate-50 to-slate-100 border-2 border-dashed border-slate-300 hover:border-slate-400 hover:from-slate-100 hover:to-slate-200 transition-all duration-500"
                      style={{
                        WebkitTapHighlightColor: 'transparent'
                      }}
                    >
                      <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
                        {action.label}
                      </span>
                      <action.icon className="w-5 h-5 text-slate-600 group-hover:text-slate-800 group-hover:translate-x-1 transition-all" strokeWidth={2} />
                    </motion.button>
                  );
                }

                // Regular action button
                return (
                <motion.button
                  key={action.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.4, 
                    delay: 0.05 * index,
                    ease: [0.34, 1.56, 0.64, 1]
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={action.onClick}
                  className="group relative flex flex-col items-center justify-center p-5 lg:p-6 rounded-[22px] bg-white/95 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08),0_4px_24px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_12px_48px_-8px_rgba(0,0,0,0.08)] transition-all duration-500 min-h-[120px] lg:min-h-[140px]"
                  style={{
                    WebkitTapHighlightColor: 'transparent'
                  }}
                >
                  {/* Noise texture */}
                  <div
                    className="absolute inset-0 rounded-[22px] opacity-[0.015] pointer-events-none mix-blend-overlay"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`
                    }}
                  />

                  {/* Glow effect on hover */}
                  <div
                    className="absolute inset-0 rounded-[22px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 50% 50%, ${action.color}25, transparent 70%)`,
                      filter: 'blur(20px)'
                    }}
                  />

                  {/* Icon container */}
                  <div
                    className="relative flex items-center justify-center w-12 h-12 lg:w-14 lg:h-14 mb-3 rounded-[18px] transition-all duration-500 group-hover:scale-110"
                    style={{ background: action.bgColor }}
                  >
                    <div style={{ color: action.color }}>
                      <action.icon
                        className="w-6 h-6 lg:w-7 lg:h-7 transition-all duration-500 group-hover:rotate-3"
                        strokeWidth={2}
                      />
                    </div>
                    
                    {/* Enhanced Badge with Animation */}
                    {action.badge !== undefined && action.badge > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ 
                          type: 'spring',
                          stiffness: 500,
                          damping: 15,
                          delay: 0.1 + (0.05 * index)
                        }}
                        className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[24px] h-[24px] px-2 text-[11px] font-black text-white rounded-full ring-2 ring-white"
                        style={{
                          background: 'linear-gradient(135deg, #FF3B30 0%, #FF2D55 50%, #D32F2F 100%)',
                          boxShadow: '0 4px 12px rgba(255, 59, 48, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        <motion.span
                          animate={{ 
                            scale: [1, 1.1, 1],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }}
                        >
                          {action.badge > 99 ? '99+' : action.badge}
                        </motion.span>
                      </motion.span>
                    )}
                    
                    {/* Zero Badge - Subtle Success Indicator */}
                    {action.badge === 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ 
                          type: 'spring',
                          stiffness: 500,
                          damping: 15,
                          delay: 0.1 + (0.05 * index)
                        }}
                        className="absolute -top-1 -right-1 flex items-center justify-center w-[20px] h-[20px] text-[10px] font-bold text-white rounded-full ring-2 ring-white"
                        style={{
                          background: 'linear-gradient(135deg, #34C759 0%, #30D158 50%, #28A745 100%)',
                          boxShadow: '0 2px 8px rgba(52, 199, 89, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        0
                      </motion.span>
                    )}
                  </div>

                  {/* Label */}
                  <span className="text-[13px] font-semibold tracking-tight text-[#1C1C1E] text-center leading-tight px-1">
                    {language === 'ar' ? action.labelAr : action.label}
                  </span>
                  
                  {/* Sub-label (optional) */}
                  {(action.subLabel || action.subLabelAr) && (
                    <span className="text-[11px] text-slate-500 text-center leading-tight mt-1 px-1">
                      {language === 'ar' ? action.subLabelAr : action.subLabel}
                    </span>
                  )}
                </motion.button>
                );
              })}
            </div>
          </section>

          {/* Main Content Area */}
          <div className="w-full min-w-0 max-w-full overflow-hidden">
            {children}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet (replaces right panel on mobile) */}
      {(bottomSheet || rightPanel) && (
        <>
          {/* Trigger button for bottom sheet (mobile only) */}
          <button
            onClick={() => setShowBottomSheet(true)}
            className="xl:hidden fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-purple-600 hover:bg-purple-700 active:scale-95 flex items-center justify-center shadow-lg shadow-purple-500/40 transition-all duration-200"
            aria-label={language === 'ar' ? 'عرض التفاصيل' : t.common.view}
          >
            <ChevronDown className="w-6 h-6 text-white" strokeWidth={2.5} />
          </button>

          <AnimatePresence>
            {showBottomSheet && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowBottomSheet(false)}
                  className="fixed inset-0 bg-black/40 z-40 xl:hidden"
                />

                {/* Sheet */}
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                  className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto xl:hidden"
                >
                  {/* Handle */}
                  <div className="flex justify-center pt-3 pb-2 sticky top-0 bg-white z-10">
                    <div className="w-12 h-1.5 rounded-full bg-slate-300" />
                  </div>

                  {/* Content */}
                  <div className="p-6 pb-safe-bottom">
                    {bottomSheet || rightPanel}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Safe area CSS */}
      <style jsx global>{`
        .pb-safe-bottom {
          padding-bottom: max(24px, env(safe-area-inset-bottom));
        }
        
        @supports (padding: max(0px)) {
          .pb-safe-bottom {
            padding-bottom: max(24px, env(safe-area-inset-bottom));
          }
        }
      `}</style>
    </div>
  );
});
