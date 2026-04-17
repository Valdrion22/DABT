'use client'

import { memo } from 'react'
import { motion } from 'framer-motion'
import { STATUS_COLORS, STATUS_LABELS } from '../_constants'
import type { StudentStatus } from '../_types'

interface StatusPillProps {
  status: StudentStatus
  size?: 'sm' | 'lg'
  locale?: 'ar' | 'en'
}

/**
 * Premium Status Badge with animated dot and gradient background
 * 
 * Features:
 * - Smooth color transitions
 * - Animated pulse for urgent states
 * - Gradient backgrounds for premium feel
 * - Accessibility-compliant
 */
export const StatusPill = memo(function StatusPill({
  status,
  size = 'sm',
  locale = 'ar',
}: StatusPillProps) {
  const colors = STATUS_COLORS[status]
  const label = STATUS_LABELS[status][locale]

  const sizeClasses =
    size === 'lg' 
      ? 'px-3 py-1.5 text-sm gap-2' 
      : 'px-2.5 py-1 text-xs gap-1.5'

  const dotSize = size === 'lg' ? 'w-2 h-2' : 'w-1.5 h-1.5'

  // Pulse animation for urgent states
  const shouldPulse = status === 'overdue' || status === 'on_exit'

  return (
    <motion.span
      role="status"
      aria-label={`${STATUS_LABELS[status].en}: ${STATUS_LABELS[status].ar}`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2, type: 'spring', stiffness: 400, damping: 25 }}
      className={`
        inline-flex items-center rounded-full border-[1.5px]
        ${colors.bg} ${colors.border} ${colors.text}
        ${sizeClasses}
        select-none whitespace-nowrap font-semibold
        shadow-sm
      `}
    >
      {/* Animated Status Dot */}
      <motion.span
        aria-hidden="true"
        className={`
          ${dotSize} rounded-full
          ${colors.dot}
          relative
        `}
        animate={shouldPulse ? {
          scale: [1, 1.3, 1],
          opacity: [1, 0.7, 1],
        } : {}}
        transition={shouldPulse ? {
          duration: status === 'overdue' ? 1 : 2,
          repeat: Infinity,
          ease: 'easeInOut',
        } : {}}
      >
        {/* Glow effect for urgent states */}
        {shouldPulse && (
          <motion.span
            className={`absolute inset-0 rounded-full ${colors.dot} blur-sm`}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: status === 'overdue' ? 1 : 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </motion.span>
      
      {/* Label */}
      <span className="leading-none">{label}</span>
    </motion.span>
  )
})
