'use client'

import { memo } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-stub'
import { getAvatarColor, getInitials } from '../_utils/avatarColor'
import { StatusPill } from './StatusPill'
import type { StudentSearchResult } from '../_types'

interface StudentResultCardProps {
  student: StudentSearchResult
  onClick: () => void
  isSelected?: boolean
}

export const StudentResultCard = memo(function StudentResultCard({
  student,
  onClick,
  isSelected,
}: StudentResultCardProps) {
  const { isArabic } = useTranslation()
  const avatarColor = getAvatarColor(student.id)
  const initials = getInitials(student.nameAr, student.nameEn)
  
  // Show only the name in the current language
  const displayName = isArabic ? student.nameAr : student.nameEn

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={displayName}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15, type: 'spring', stiffness: 400, damping: 25 }}
      className={`
        relative w-full min-h-[72px] p-4 rounded-2xl border-[1.5px]
        flex items-center gap-3
        transition-all duration-200
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
        overflow-hidden group
        ${isSelected
          ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-300 shadow-lg shadow-blue-500/10'
          : 'bg-white border-zinc-200 hover:border-zinc-300 hover:shadow-md'
        }
      `}
    >
      {/* Premium Background Gradient on Hover */}
      <div className={`
        absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 
        opacity-0 group-hover:opacity-100 transition-opacity duration-300
        ${isSelected ? 'opacity-100' : ''}
      `} />

      {/* Premium Avatar with Glow */}
      <motion.div
        aria-hidden="true"
        className={`
          relative w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0
          ${avatarColor.bg} ${avatarColor.text}
          text-sm font-semibold shadow-lg
          ${isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-blue-100' : ''}
        `}
        whileHover={{ rotate: [0, -5, 5, 0] }}
        transition={{ duration: 0.3 }}
      >
        {initials}
        {/* Subtle shine effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent" />
      </motion.div>

      {/* Content */}
      <div className="flex-1 min-w-0 text-start relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-[15px] font-semibold text-zinc-900 truncate">
            {displayName}
          </p>
          <StatusPill status={student.currentStatus} size="sm" />
        </div>
        <p className="text-[11px] text-zinc-400 truncate mt-0.5">
          {student.gradeLabel} · {student.classNameAr}
        </p>
      </div>

      {/* Premium Chevron Indicator */}
      <motion.div
        className="flex-shrink-0 relative z-10"
        animate={isSelected ? { x: 2 } : { x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ChevronLeft 
          className={`w-5 h-5 transition-colors duration-200 ${
            isSelected ? 'text-blue-600' : 'text-zinc-300 group-hover:text-zinc-400'
          }`}
        />
      </motion.div>

      {/* Selected Indicator Glow */}
      {isSelected && (
        <motion.div
          layoutId="selected-card"
          className="absolute inset-0 rounded-2xl border-2 border-blue-500/50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        />
      )}
    </motion.button>
  )
})
