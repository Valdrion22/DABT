'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { getAvatarColor, getInitials } from '../../_utils/avatarColor'
import { useIncomingRequests } from '../../_hooks/useIncomingRequests'
import { useStudentRequest } from '../../_hooks/useStudentRequest'
import { formatScanTime } from '../../_utils/formatScanTime'
import { REASON_LABELS, MIN_TAP_TARGET_PX } from '../../_constants'
import type { StudentRequest } from '../../_types'

interface IncomingRequestBannerProps {
  teacherId: string
}

function RequestBanner({
  request,
  onRelease,
  onDecline,
}: {
  request: StudentRequest
  onRelease: () => Promise<void>
  onDecline: () => Promise<void>
}) {
  const prefersReduced = useReducedMotion()
  const [isProcessing, setIsProcessing] = useState(false)
  const avatarColor = getAvatarColor(request.requestingTeacherId)
  const initials = getInitials(request.requestingTeacherNameAr)
  const timeAgo = formatScanTime(request.createdAt, 'ar')
  const reasonLabel = (REASON_LABELS as any)[String(request.reason)]?.ar ?? request.reasonCustom

  const handleAction = async (action: () => Promise<void>) => {
    setIsProcessing(true)
    try {
      await action()
    } catch {
      // Error shown via toast
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { height: 0, opacity: 0 }
      }
      animate={{ height: 'auto', opacity: 1 }}
      exit={
        prefersReduced
          ? { opacity: 0 }
          : { height: 0, opacity: 0 }
      }
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="overflow-hidden"
    >
      <div className="bg-amber-50/80 border-s-4 border-amber-500 p-4 mb-3 rounded-e-lg">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            aria-hidden="true"
            className={`
              w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
              ${avatarColor.bg} ${avatarColor.text}
              text-sm font-medium
            `}
          >
            {initials}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-900 mb-0.5">
              المعلم {request.requestingTeacherNameAr} يطلب{' '}
              {request.studentNameAr}
            </p>
            <p className="text-xs text-zinc-600">
              {reasonLabel} · تم الإرسال {timeAgo}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => handleAction(onDecline)}
              disabled={isProcessing}
              className="
                h-9 px-3 rounded-lg
                bg-white border-[0.5px] border-zinc-200
                text-xs font-medium text-zinc-600
                hover:bg-zinc-50 active:scale-[0.97]
                disabled:opacity-50
                transition-all duration-150
              "
              style={{ minHeight: MIN_TAP_TARGET_PX }}
            >
              رفض
            </button>
            <button
              type="button"
              onClick={() => handleAction(onRelease)}
              disabled={isProcessing}
              className="
                h-9 px-3 rounded-lg
                bg-amber-600 text-white
                text-xs font-medium
                hover:bg-amber-700 active:scale-[0.97]
                disabled:opacity-50
                transition-all duration-150
                flex items-center gap-1
              "
              style={{ minHeight: MIN_TAP_TARGET_PX }}
            >
              <span>إطلاق الطالب</span>
              <ArrowLeft size={14} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function IncomingRequestBanner({ teacherId }: IncomingRequestBannerProps) {
  const { requests, removeRequest } = useIncomingRequests(teacherId)
  const { releaseStudent, declineRequest } = useStudentRequest()

  const handleRelease = async (request: StudentRequest) => {
    await releaseStudent({ requestId: request.id })
    removeRequest(request.id)
  }

  const handleDecline = async (request: StudentRequest) => {
    await declineRequest({ requestId: request.id })
    removeRequest(request.id)
  }

  return (
    <div aria-live="polite" aria-label="Incoming student requests">
      <AnimatePresence>
        {requests.map((request) => (
          <RequestBanner
            key={request.id}
            request={request}
            onRelease={() => handleRelease(request)}
            onDecline={() => handleDecline(request)}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
