'use client'

import { Send } from 'lucide-react'
import { motion } from 'framer-motion'
import { MIN_TAP_TARGET_PX } from '../../_constants'

interface RequestButtonProps {
  onClick: () => void
  disabled?: boolean
  isInOwnSession?: boolean
}

export function RequestButton({ onClick, disabled, isInOwnSession }: RequestButtonProps) {
  if (isInOwnSession) {
    return (
      <div className="py-3 px-4 rounded-xl bg-blue-50 border-[0.5px] border-blue-200 text-center">
        <p className="text-sm text-blue-700 font-medium">✓ هذا الطالب في حصتك الحالية</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        whileTap={disabled ? {} : { scale: 0.97 }}
        transition={{ duration: 0.1 }}
        aria-label="Request student"
        className={`
          w-full rounded-xl font-medium
          flex items-center justify-center gap-2
          transition-all duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
          ${disabled
            ? 'h-11 bg-zinc-100 text-zinc-400 cursor-not-allowed'
            : 'h-[52px] bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/25 sm:h-11'
          }
        `}
        style={{ minHeight: MIN_TAP_TARGET_PX }}
      >
        <Send size={16} className="rtl:rotate-180" />
        <span className="text-sm">طلب الطالب</span>
      </motion.button>
      
      {disabled && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-zinc-500 text-center px-2"
        >
          يمكنك طلب الطلاب فقط خلال حصتك النشطة
        </motion.p>
      )}
    </div>
  )
}
