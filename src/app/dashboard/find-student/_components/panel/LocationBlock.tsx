'use client'

import { motion } from 'framer-motion'
import { MapPin, Clock, User, AlertCircle } from 'lucide-react'
import type { StudentStatusSnapshot } from '../../_types'

interface LocationBlockProps {
  snapshot: StudentStatusSnapshot
}

export function LocationBlock({ snapshot }: LocationBlockProps) {
  const { status } = snapshot

  // IN_CLASS state
  if (status === 'in_class' && snapshot.subjectAr && snapshot.teacherNameAr) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border-[1.5px] border-green-200"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-500/25">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-xs text-green-700 font-medium mb-1">الموقع الحالي</p>
            <p className="text-sm font-bold text-green-900 mb-1">
              {snapshot.subjectAr}
            </p>
            <div className="flex items-center gap-2 text-xs text-green-700">
              <User className="w-3.5 h-3.5" />
              <span>{snapshot.teacherNameAr}</span>
            </div>
            {snapshot.periodNumber && (
              <div className="flex items-center gap-2 text-xs text-green-600 mt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>الحصة {snapshot.periodNumber}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // ON_EXIT state
  if (status === 'on_exit' && snapshot.destinationAr) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-[1.5px] border-amber-200"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/25">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-xs text-amber-700 font-medium mb-1">في خروج إلى</p>
            <p className="text-sm font-bold text-amber-900 mb-1">
              {snapshot.destinationAr}
            </p>
            {snapshot.exitApprovedByAr && (
              <div className="flex items-center gap-2 text-xs text-amber-700">
                <User className="w-3.5 h-3.5" />
                <span>بإذن من {snapshot.exitApprovedByAr}</span>
              </div>
            )}
            {snapshot.exitExpectedBack && (
              <div className="flex items-center gap-2 text-xs text-amber-600 mt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>العودة المتوقعة: {new Date(String(snapshot.exitExpectedBack)).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // OVERDUE state
  if (status === 'overdue' && snapshot.destinationAr) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-red-50 to-rose-50 border-[1.5px] border-red-200"
      >
        <div className="flex items-start gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-500/25"
          >
            <AlertCircle className="w-5 h-5 text-white" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <p className="text-xs text-red-700 font-medium mb-1">⚠️ متأخر عن العودة</p>
            <p className="text-sm font-bold text-red-900 mb-1">
              {snapshot.destinationAr}
            </p>
            {snapshot.exitApprovedByAr && (
              <div className="flex items-center gap-2 text-xs text-red-700">
                <User className="w-3.5 h-3.5" />
                <span>بإذن من {snapshot.exitApprovedByAr}</span>
              </div>
            )}
            {snapshot.exitExpectedBack && (
              <div className="flex items-center gap-2 text-xs text-red-600 mt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>كان من المفترض العودة: {new Date(String(snapshot.exitExpectedBack)).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // NO_SESSION state
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="p-4 rounded-2xl bg-gradient-to-br from-zinc-50 to-zinc-100 border-[1.5px] border-zinc-200"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-zinc-300 flex items-center justify-center flex-shrink-0">
          <MapPin className="w-5 h-5 text-zinc-600" />
        </div>
        
        <div className="flex-1">
          <p className="text-sm font-medium text-zinc-700">
            لا توجد حصة نشطة حاليًا
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">
            الطالب غير مسجل في أي حصة
          </p>
        </div>
      </div>
    </motion.div>
  )
}
