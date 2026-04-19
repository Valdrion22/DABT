'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-stub'
import { ReasonToggleGroup } from './ReasonToggleGroup'
import { MIN_TAP_TARGET_PX } from '../../_constants'
import type { RequestReason, StudentSearchResult } from '../../_types'

interface RequestReasonSheetProps {
  isOpen: boolean
  onClose: () => void
  student: StudentSearchResult
  currentTeacherName?: string
  currentClassName?: string
  onSubmit: (reason: RequestReason, reasonCustom?: string) => Promise<void>
}

export function RequestReasonSheet({
  isOpen,
  onClose,
  student,
  currentTeacherName,
  currentClassName,
  onSubmit,
}: RequestReasonSheetProps) {
  const { isArabic } = useTranslation()
  const prefersReduced = useReducedMotion()
  const [selectedReason, setSelectedReason] = useState<RequestReason | null>(null)
  const [customReason, setCustomReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Show only the name in the current language
  const displayName = isArabic ? student.nameAr : student.nameEn

  const canSubmit =
    selectedReason !== null &&
    (selectedReason !== 'other' || customReason.trim().length > 0)

  const handleSubmit = async () => {
    if (!canSubmit) return
    setIsSubmitting(true)
    try {
      await onSubmit(
        selectedReason,
        selectedReason === 'other' ? customReason : undefined
      )
      onClose()
      setSelectedReason(null)
      setCustomReason('')
    } catch {
      // Error shown via toast
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40"
            aria-hidden="true"
          />

          {/* Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`طلب ${displayName}`}
            initial={prefersReduced ? { opacity: 0 } : { y: '100%' }}
            animate={prefersReduced ? { opacity: 1 } : { y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="
              fixed bottom-0 left-0 right-0 z-50
              bg-white rounded-t-2xl
              max-h-[85vh] overflow-y-auto
              overscroll-contain
            "
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-9 h-1 rounded-full bg-zinc-300" />
            </div>

            {/* Content */}
            <div className="px-5 pb-8">
              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex-1">
                  <h2 className="text-base font-medium text-zinc-900 mb-0.5">
                    طلب {displayName}
                  </h2>
                  {currentTeacherName && currentClassName && (
                    <p className="text-xs text-zinc-500">
                      حاليًا مع {currentTeacherName} في {currentClassName}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="
                    p-1.5 -mt-1 -me-1 rounded-lg
                    hover:bg-zinc-100 active:scale-95
                    transition-all duration-100
                  "
                >
                  <X size={18} className="text-zinc-400" />
                </button>
              </div>

              {/* Reason picker */}
              <div className="mb-5">
                <label className="block text-xs font-medium text-zinc-600 mb-2.5">
                  السبب (مطلوب)
                </label>
                <ReasonToggleGroup
                  selected={selectedReason}
                  onSelect={setSelectedReason}
                  showOtherInput={selectedReason === 'other'}
                  otherValue={customReason}
                  onOtherChange={setCustomReason}
                />
              </div>

              {/* Submit */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit || isSubmitting}
                className="
                  w-full rounded-xl
                  bg-[#378ADD] text-white font-medium text-sm
                  disabled:bg-zinc-200 disabled:text-zinc-400
                  hover:bg-[#2d7acc] active:scale-[0.97]
                  transition-all duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
                "
                style={{ height: 52, minHeight: MIN_TAP_TARGET_PX }}
              >
                {isSubmitting ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
