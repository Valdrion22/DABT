/**
 * Student Context Banner
 * Shows warnings and context before creating exit
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Info, XCircle, Heart, Clock, TrendingUp } from 'lucide-react';
import type { Warning } from '@/lib/exits/student-context';

interface StudentContextBannerProps {
  warnings: Warning[];
  isRTL?: boolean;
}

export function StudentContextBanner({ warnings, isRTL = true }: StudentContextBannerProps) {
  if (!warnings || warnings.length === 0) return null;

  const getIcon = (level: Warning['level']) => {
    switch (level) {
      case 'error':
        return XCircle;
      case 'warning':
        return AlertTriangle;
      case 'info':
        return Info;
    }
  };

  const getStyle = (level: Warning['level']) => {
    switch (level) {
      case 'error':
        return 'bg-red-50 border-red-300 text-red-900';
      case 'warning':
        return 'bg-amber-50 border-amber-300 text-amber-900';
      case 'info':
        return 'bg-blue-50 border-blue-300 text-blue-900';
    }
  };

  const getIconColor = (level: Warning['level']) => {
    switch (level) {
      case 'error':
        return 'text-red-600';
      case 'warning':
        return 'text-amber-600';
      case 'info':
        return 'text-blue-600';
    }
  };

  return (
    <div className="space-y-3 mb-6">
      <AnimatePresence mode="popLayout">
        {warnings.map((warning, index) => {
          const Icon = getIcon(warning.level);
          const message = isRTL ? (warning.messageAr || warning.message) : warning.message;

          return (
            <motion.div
              key={`${warning.level}-${index}`}
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
              className={`rounded-xl p-4 border-2 ${getStyle(warning.level)}`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${getIconColor(warning.level)}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-relaxed">
                    {message}
                  </p>
                  
                  {/* Show metadata if available */}
                  {warning.metadata && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {warning.metadata.exitCount && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 text-xs font-bold">
                          <TrendingUp className="w-3 h-3" />
                          {warning.metadata.exitCount} {isRTL ? 'خروج' : 'exits'}
                        </span>
                      )}
                      {warning.metadata.conditionType && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 text-xs font-bold">
                          <Heart className="w-3 h-3" />
                          {warning.metadata.conditionType}
                        </span>
                      )}
                      {warning.metadata.minDuration && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 text-xs font-bold">
                          <Clock className="w-3 h-3" />
                          {isRTL ? 'حد أدنى' : 'Min'}: {warning.metadata.minDuration}{isRTL ? 'د' : 'm'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
