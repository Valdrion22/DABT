'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ReasonToggleGroup } from './ReasonToggleGroup'
import { useTranslation } from '@/lib/i18n-stub'
import type { RequestReason, StudentSearchResult } from '../../_types'

interface RequestReasonPanelProps {
  isOpen: boolean
  onClose: () => void
  student: StudentSearchResult
  currentTeacherName?: string
  currentClassName?: string
  onSubmit: (reason: RequestReason, reasonCustom?: string) => Promise<void>
}

export function RequestReasonPanel({
  isOpen,
  onClose,
  student,
  currentTeacherName,
  currentClassName,
  onSubmit,
}: RequestReasonPanelProps) {
  const { t, isArabic } = useTranslation()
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
        <motion.div
          initial={
            prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }
          }
          animate={{ height: 'auto', opacity: 1 }}
          exit={
            prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }
          }
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="overflow-hidden"
        >
          <div className="p-5 bg-zinc-50 rounded-xl border-[0.5px] border-zinc-200 mt-2">
            {/* Header */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-zinc-900 mb-0.5">
                ??? {displayName}
              </h3>
              {currentTeacherName && currentClassName && (
                <p className="text-xs text-zinc-500">
                  ?????? ?? {currentTeacherName} ?? {currentClassName}
                </p>
              )}
            </div>

            {/* Reason picker */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-600 mb-2.5">
                ????? (?????)
              </label>
              <ReasonToggleGroup
                selected={selectedReason}
                onSelect={setSelectedReason}
                showOtherInput={selectedReason === 'other'}
                otherValue={customReason}
                onOtherChange={setCustomReason}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="
                  flex-1 h-10 rounded-lg
                  bg-white border-[0.5px] border-zinc-200
                  text-sm font-medium text-zinc-600
                  hover:bg-zinc-50 active:scale-[0.97]
                  transition-all duration-150
                "
              >
                ?????
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit || isSubmitting}
                className="
                  flex-1 h-10 rounded-lg
                  bg-[#378ADD] text-white text-sm font-medium
                  disabled:bg-zinc-200 disabled:text-zinc-400
                  hover:bg-[#2d7acc] active:scale-[0.97]
                  transition-all duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                "
              >
                {isSubmitting ? '???? ???????...' : '????? ?????'}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
