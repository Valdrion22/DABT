'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import type { AlertItem } from '@/lib/types/principal-dashboard';

interface AlertCardProps {
  alert: AlertItem;
  onAction?: () => void;
  onAcknowledge: () => void;
  delay?: number;
}

export function AlertCard({ alert, onAction, onAcknowledge, delay = 0 }: AlertCardProps) {
  const severityConfig = {
    critical: {
      icon: AlertTriangle,
      color: '#DC2626',
      bg: '#FEE2E2',
      pulse: true,
    },
    high: {
      icon: AlertTriangle,
      color: '#EA580C',
      bg: '#FFEDD5',
      pulse: false,
    },
    medium: {
      icon: Clock,
      color: '#F59E0B',
      bg: '#FEF3C7',
      pulse: false,
    },
    low: {
      icon: Clock,
      color: '#3B82F6',
      bg: '#DBEAFE',
      pulse: false,
    },
  };

  const config = severityConfig[alert.severity];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, delay }}
      className="relative overflow-hidden rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-lg"
      style={{
        backgroundColor: config.bg,
        borderColor: `${config.color}40`,
      }}
    >
      {/* Pulse animation for critical alerts */}
      {config.pulse && (
        <motion.div
          className="absolute inset-0 rounded-xl"
          style={{ backgroundColor: config.color }}
          initial={{ opacity: 0.1 }}
          animate={{ opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="relative z-10 flex items-start gap-3">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'white' }}
        >
          <Icon className="w-5 h-5" style={{ color: config.color }} strokeWidth={2} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-bold text-slate-900">{alert.title}</h4>
            <span className="text-xs text-slate-500 flex-shrink-0">{alert.timestamp}</span>
          </div>

          <p className="text-xs text-slate-700 mb-3 leading-relaxed">{alert.description}</p>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {alert.actionRequired && onAction && (
              <button
                onClick={onAction}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors duration-200"
                style={{ backgroundColor: config.color }}
              >
                {alert.actionLabel || 'Take Action'}
              </button>
            )}

            {!alert.acknowledged && (
              <button
                onClick={onAcknowledge}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-50 transition-colors duration-200 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Acknowledge
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
