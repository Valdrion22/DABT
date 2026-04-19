'use client'

import { motion } from 'framer-motion'
import { User, GraduationCap } from 'lucide-react'
import { StatusPill } from '../StatusPill'
import type { StudentSearchResult, StudentStatus } from '../../_types'
import { useTranslation } from '@/lib/i18n-stub'

interface StudentPanelHeaderProps {
  student: StudentSearchResult
  currentStatus: StudentStatus
}

export function StudentPanelHeader({ student, currentStatus }: StudentPanelHeaderProps) {
  const { isArabic } = useTranslation()
  
  // Show only the name in the current language
  const displayName = isArabic ? student.nameAr : student.nameEn
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Student Name with Premium Typography */}
      <div>
        <h3 className="text-xl font-bold text-zinc-900 mb-1 leading-tight">
          {displayName}
        </h3>
      </div>

      {/* Status Badge - Large */}
      <div>
        <StatusPill status={currentStatus} size="lg" />
      </div>

      {/* Student Info Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Grade Card */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-3 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200"
        >
          <div className="flex items-center gap-2 mb-1">
            <GraduationCap className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-blue-700 font-medium">الصف</span>
          </div>
          <p className="text-sm font-bold text-blue-900">
            {student.gradeLabel}
          </p>
        </motion.div>

        {/* Class Card */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-3 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200"
        >
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-purple-700 font-medium">الشعبة</span>
          </div>
          <p className="text-sm font-bold text-purple-900">
            {student.classNameAr}
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
