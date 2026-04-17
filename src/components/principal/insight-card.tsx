'use client';

import { motion } from 'framer-motion';
import { ChevronRight, X } from 'lucide-react';
import type { InsightCard as InsightCardType } from '@/lib/types/principal-dashboard';

interface InsightCardProps {
  insight: InsightCardType;
  onAction: () => void;
  onDismiss: () => void;
  delay?: number;
}

export function InsightCard({ insight, onAction, onDismiss, delay = 0 }: InsightCardProps) {
  const severityConfig = {
    critical: {
      bg: '#FEE2E2',
      border: '#DC2626',
      badge: { bg: '#FEE2E2', text: '#DC2626' },
    },
    warning: {
      bg: '#FFEDD5',
      border: '#EA580C',
      badge: { bg: '#FFEDD5', text: '#EA580C' },
    },
    info: {
      bg: '#DBEAFE',
      border: '#2563EB',
      badge: { bg: '#DBEAFE', text: '#2563EB' },
    },
    success: {
      bg: '#DCFCE7',
      border: '#15803D',
      badge: { bg: '#DCFCE7', text: '#15803D' },
    },
  };

  const config = severityConfig[insight.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3, delay }}
      className="group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:shadow-xl"
      style={{
        backgroundColor: config.bg,
        borderColor: `${config.border}40`,
      }}
    >
      {/* Dismiss button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/80 hover:bg-white flex items-center justify-center transition-colors duration-200 opacity-0 group-hover:opacity-100"
      >
        <X className="w-4 h-4 text-slate-600" />
      </button>

      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center flex-shrink-0">
            <div className="w-6 h-6" style={{ color: config.border }}>
              {/* Icon would be rendered here based on insight.icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h3 className="text-lg font-bold text-slate-900">{insight.title}</h3>
              <span
                className="px-3 py-1 rounded-full text-xs font-bold uppercase flex-shrink-0"
                style={{
                  backgroundColor: config.badge.bg,
                  color: config.badge.text,
                }}
              >
                {insight.type}
              </span>
            </div>

            <p className="text-sm text-slate-700 mb-3 leading-relaxed">{insight.description}</p>

            {/* Explanation */}
            <div className="p-3 rounded-lg bg-white/60 mb-4">
              <p className="text-xs text-slate-600 leading-relaxed">{insight.explanation}</p>
            </div>

            {/* Action button */}
            <button
              onClick={onAction}
              className="flex items-center gap-2 text-sm font-semibold transition-all duration-200 hover:gap-3"
              style={{ color: config.border }}
            >
              <span>{insight.actionLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
