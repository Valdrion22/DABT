'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import {
  REASON_LABELS,
  DURATION_OPTIONS_MIN,
  REST_OF_PERIOD_MIN,
  MAX_EXCUSE_NOTE_CHARS,
} from '../../_constants'
import type { RequestReason, ExcuseFormInput } from '../../_types'

interface ExcuseFormProps {
  studentNameAr: string
  prefilledReason: RequestReason
  onSubmit: (excuse: ExcuseFormInput) => Promise<void>
}

export function ExcuseForm({
  studentNameAr,
  prefilledReason,
  onSubmit,
}: ExcuseFormProps) {
  const prefersReduced = useReducedMotion()
  const [excuseType, setExcuseType] = useState<RequestReason>(prefilledReason)
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canSubmit =
    durationMinutes !== null && notes.length <= MAX_EXCUSE_NOTE_CHARS

  const handleSubmit = async () => {
    if (!canSubmit) return
    setIsSubmitting(true)
    try {
      await onSubmit({
        excuseType,
        durationMinutes,
        notes: notes.trim() || undefined,
      })
    } catch {
      // Error shown via toast from parent
    } finally {
      setIsSubmitting(false)
    }
  }

  const noteCountColor =
    notes.length > 180 ? 'text-red-500' : 'text-zinc-400'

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
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="overflow-hidden"
    >
      <div className="p-4 rounded-xl bg-green-50/60 border-[0.5px] border-green-200">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <CheckCircle2 className="text-green-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-green-900">
              وصل {studentNameAr}
            </p>
            <p className="text-[11px] text-green-700">
              قم بتعيين تفاصيل العذر للسجل المدرسي
            </p>
          </div>
        </div>

        {/* Reason — pre-filled select */}
        <div className="mb-4">
          <label className="block text-[11px] font-medium text-zinc-600 mb-2 uppercase tracking-wider">
            السبب (مملوء مسبقًا من الطلب):
          </label>
          <select
            value={excuseType}
            onChange={(e) => setExcuseType(e.target.value as RequestReason)}
            className="
              w-full h-10 px-3 rounded-lg border-[0.5px] border-zinc-200
              bg-white text-sm text-zinc-900
              focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
            "
            style={{ fontSize: '16px' }}
          >
            {Object.entries(REASON_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label.ar} — {label.en}
              </option>
            ))}
          </select>
        </div>

        {/* Duration — toggle group (not dropdown) */}
        <div className="mb-4">
          <label className="block text-[11px] font-medium text-zinc-600 mb-2 uppercase tracking-wider">
            الوقت المتوقع معك:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DURATION_OPTIONS_MIN.map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => setDurationMinutes(min)}
                className={`
                  h-10 rounded-lg border-[0.5px] text-sm font-medium
                  transition-all duration-150 active:scale-[0.97]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500
                  ${durationMinutes === min
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }
                `}
              >
                {min} دقيقة
              </button>
            ))}
            {/* Rest of period */}
            <button
              type="button"
              onClick={() => setDurationMinutes(REST_OF_PERIOD_MIN)}
              className={`
                col-span-3 h-10 rounded-lg border-[0.5px] text-sm font-medium
                transition-all duration-150 active:scale-[0.97]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500
                ${durationMinutes === REST_OF_PERIOD_MIN
                  ? 'bg-green-600 border-green-600 text-white'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                }
              `}
            >
              باقي الحصة
            </button>
          </div>
        </div>

        {/* Notes */}
        <div className="mb-4">
          <label className="block text-[11px] font-medium text-zinc-600 mb-2 uppercase tracking-wider">
            ملاحظات (اختياري):
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أضف أي ملاحظات إضافية..."
            rows={3}
            maxLength={MAX_EXCUSE_NOTE_CHARS}
            aria-describedby="notes-count"
            className="
              w-full px-3 py-2.5 rounded-lg border-[0.5px] border-zinc-200
              bg-white text-sm text-zinc-900
              placeholder:text-zinc-400
              focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
              resize-none
            "
            style={{ fontSize: '16px' }}
          />
          <p id="notes-count" className={`text-[11px] text-end mt-1 ${noteCountColor}`}>
            {notes.length}/{MAX_EXCUSE_NOTE_CHARS}
          </p>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          className="
            w-full h-11 rounded-lg
            bg-green-600 text-white text-sm font-medium
            disabled:bg-zinc-200 disabled:text-zinc-400
            hover:bg-green-700 active:scale-[0.97]
            transition-all duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2
          "
        >
          {isSubmitting ? 'جارٍ الحفظ...' : 'حفظ العذر'}
        </button>
      </div>
    </motion.div>
  )
}
