'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { StudentPanelHeader } from './StudentPanelHeader'
import { LocationBlock } from './LocationBlock'
import { LastScanLine } from './LastScanLine'
import { RequestButton } from './RequestButton'
import { AfterRequestState } from './AfterRequestState'
import { ExcuseForm } from './ExcuseForm'
import { ExcuseSavedBadge } from './ExcuseSavedBadge'
import { RequestReasonSheet } from '../request/RequestReasonSheet'
import { RequestReasonPanel } from '../request/RequestReasonPanel'
import { useStudentStatus } from '../../_hooks/useStudentStatus'
import { useStudentRequest } from '../../_hooks/useStudentRequest'
import type { StudentSearchResult, RequestReason, ExcuseFormInput } from '../../_types'
import { useTranslation } from '@/lib/i18n-stub'

type RequestFlow =
  | { step: 'idle' }
  | { step: 'picking-reason' }
  | {
      step: 'waiting'
      requestId: string
      reason: RequestReason
      createdAt: string
      status: 'pending' | 'released' | 'declined'
      declinedByName?: string
    }
  | { step: 'excuse'; requestId: string; reason: RequestReason }
  | { step: 'done' }

interface StudentPanelProps {
  student: StudentSearchResult
  onClose: () => void
  isMobile?: boolean
}

export function StudentPanel({
  student,
  onClose,
  isMobile = false,
}: StudentPanelProps) {
  const { isArabic } = useTranslation()
  const prefersReduced = useReducedMotion()
  const { snapshot, status } = useStudentStatus(student.id)
  const {
    sendRequest,
    markGotThem,
    saveExcuse,
    cancelRequest,
  } = useStudentRequest()

  const [flow, setFlow] = useState<RequestFlow>({ step: 'idle' })

  // Show only the name in the current language
  const displayName = isArabic ? student.nameAr : student.nameEn

  const canRequestStudent = status !== null && status !== 'no_session'
  // In production, check if student is in the requesting teacher's session
  const isInOwnSession = false

  const handleSendRequest = useCallback(
    async (reason: RequestReason, reasonCustom?: string) => {
      const result = await sendRequest({
        studentId: student.id,
        reason,
        reasonCustom,
      })
      setFlow({
        step: 'waiting',
        requestId: result.requestId,
        reason,
        createdAt: new Date().toISOString(),
        status: 'pending',
      })
    },
    [sendRequest, student.id]
  )

  const handleGotThem = useCallback(async () => {
    if (flow.step !== 'waiting') return
    await markGotThem({ requestId: flow.requestId })
    setFlow({ step: 'excuse', requestId: flow.requestId, reason: flow.reason })
  }, [flow, markGotThem])

  const handleSaveExcuse = useCallback(
    async (excuse: ExcuseFormInput) => {
      if (flow.step !== 'excuse') return
      await saveExcuse({ requestId: flow.requestId, excuse })
      setFlow({ step: 'done' })
    },
    [flow, saveExcuse]
  )

  const handleCancelRequest = useCallback(async () => {
    if (flow.step !== 'waiting') return
    await cancelRequest({ requestId: flow.requestId })
    setFlow({ step: 'idle' })
  }, [flow, cancelRequest])

  const handleSendAnother = useCallback(() => {
    setFlow({ step: 'picking-reason' })
  }, [])

  const RequestComponent = isMobile ? RequestReasonSheet : RequestReasonPanel

  return (
    <>
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-xl border-[0.5px] border-zinc-200 overflow-hidden"
      >
        {/* Header section */}
        <div className="p-5 border-b-[0.5px] border-zinc-100">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-base font-medium text-zinc-900">
              تفاصيل الطالب
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="
                p-1.5 -mt-1 -me-1 rounded-lg
                hover:bg-zinc-100 active:scale-95
                transition-all duration-100
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400
              "
            >
              <X size={18} className="text-zinc-400" />
            </button>
          </div>

          {snapshot && status && (
            <StudentPanelHeader student={student} currentStatus={status} />
          )}
        </div>

        {/* Content section */}
        <div className="p-5 space-y-4">
          {/* Location */}
          {snapshot && <LocationBlock snapshot={snapshot} />}

          {/* Last scan */}
          <LastScanLine
            lastScanAt={snapshot?.lastScanAt}
            lastScanClassAr={snapshot?.lastScanClassAr}
            lastScanRoomLabel={snapshot?.lastScanRoomLabel}
          />

          {/* Divider */}
          <div className="border-t-[0.5px] border-zinc-100" />

          {/* Request flow */}
          <AnimatePresence mode="wait">
            {flow.step === 'idle' && (
              <RequestButton
                key="request-btn"
                onClick={() => setFlow({ step: 'picking-reason' })}
                disabled={!canRequestStudent}
                isInOwnSession={isInOwnSession}
              />
            )}

            {flow.step === 'waiting' && (
              <AfterRequestState
                key="after-request"
                requestId={flow.requestId}
                status={flow.status}
                createdAt={flow.createdAt}
                declinedByName={flow.declinedByName}
                onGotThem={handleGotThem}
                onCancel={handleCancelRequest}
                onSendAnother={
                  flow.status === 'declined' ? handleSendAnother : undefined
                }
              />
            )}

            {flow.step === 'excuse' && (
              <ExcuseForm
                key="excuse-form"
                studentNameAr={displayName}
                prefilledReason={flow.reason}
                onSubmit={handleSaveExcuse}
              />
            )}

            {flow.step === 'done' && (
              <ExcuseSavedBadge key="excuse-saved" />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Request reason overlay */}
      <RequestComponent
        isOpen={flow.step === 'picking-reason'}
        onClose={() => setFlow({ step: 'idle' })}
        student={student}
        currentTeacherName={snapshot?.teacherNameAr}
        currentClassName={snapshot?.subjectAr}
        onSubmit={handleSendRequest}
      />
    </>
  )
}
