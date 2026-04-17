'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Loader2, UserCheck } from 'lucide-react'
import { formatScanTime } from '../../_utils/formatScanTime'
import type { RequestStatus } from '../../_types'

interface AfterRequestStateProps {
  requestId: string
  status: RequestStatus
  createdAt: string
  onGotThem: () => Promise<void>
  onCancel: () => Promise<void>
  onSendAnother?: () => void
  declinedByName?: string
}

export function AfterRequestState({
  status,
  createdAt,
  onGotThem,
  onCancel,
  onSendAnother,
  declinedByName,
}: AfterRequestStateProps) {
  const prefersReduced = useReducedMotion()
  const [timeAgo, setTimeAgo] = useState(() => formatScanTime(createdAt, 'ar'))
  const [isProcessing, setIsProcessing] = useState(false)
  const [showCheckmark, setShowCheckmark] = useState(false)

  // Live-update the "sent X ago" text
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(formatScanTime(createdAt, 'ar'))
    }, 60_000)
    return () => clearInterval(interval)
  }, [createdAt])

  const handleGotThem = async () => {
    setIsProcessing(true)
    try {
      setShowCheckmark(true)
      await onGotThem()
      setTimeout(() => setShowCheckmark(false), 800)
    } catch {
      setShowCheckmark(false)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCancel = async () => {
    setIsProcessing(true)
    try {
      await onCancel()
    } catch {
      // Error shown via toast from parent
    } finally {
      setIsProcessing(false)
    }
  }

  // Declined state
  if (status === 'declined') {
    return (
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-red-50/60 border-[0.5px] border-red-200"
      >
        <p className="text-sm text-red-700 mb-3">
          تم رفض الطلب من {declinedByName ?? 'المعلم'}
        </p>
        {onSendAnother && (
          <button
            type="button"
            onClick={onSendAnother}
            className="
              w-full h-10 rounded-lg
              bg-white border-[0.5px] border-red-200
              text-sm font-medium text-red-700
              hover:bg-red-50 active:scale-[0.97]
              transition-all duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500
            "
          >
            إرسال طلب آخر
          </button>
        )}
      </motion.div>
    )
  }

  // Pending or released — "student is on their way"
  if (status === 'released' || status === 'pending') {
    return (
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="p-4 rounded-xl bg-blue-50/60 border-[0.5px] border-blue-200"
      >
        {/* Status row */}
        <div className="flex items-center gap-3 mb-4">
          <Loader2
            className="text-blue-600 animate-spin flex-shrink-0"
            size={18}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-blue-900">
              الطالب في طريقه إليك
            </p>
            <p className="text-[11px] text-blue-600">
              تم إرسال الطلب {timeAgo}
            </p>
          </div>
        </div>

        {/* "Got them" button — satisfying scale-up on mount */}
        <motion.button
          type="button"
          onClick={handleGotThem}
          disabled={isProcessing}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="
            w-full h-[52px] sm:h-11 rounded-xl
            bg-green-600 text-white font-medium
            flex items-center justify-center gap-2
            disabled:bg-zinc-200 disabled:text-zinc-400
            hover:bg-green-700
            transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2
          "
          aria-label="Mark student as received"
        >
          {showCheckmark ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              <UserCheck size={20} />
            </motion.div>
          ) : (
            <>
              <UserCheck size={16} />
              <span className="text-sm">وصل الطالب</span>
            </>
          )}
        </motion.button>

        {/* Cancel — smaller, muted */}
        <button
          type="button"
          onClick={handleCancel}
          disabled={isProcessing}
          className="
            w-full h-9 mt-2 rounded-lg
            text-xs text-zinc-500
            hover:text-zinc-700 hover:bg-zinc-100
            active:scale-[0.97]
            transition-all duration-150
          "
        >
          إلغاء الطلب
        </button>
      </motion.div>
    )
  }

  return null
}
