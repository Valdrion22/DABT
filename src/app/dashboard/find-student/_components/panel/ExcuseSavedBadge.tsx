'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

export function ExcuseSavedBadge() {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      role="status"
      className="p-4 rounded-xl bg-green-50/60 border-[0.5px] border-green-200"
    >
      <div className="flex items-center gap-2">
        <CheckCircle2 className="text-green-600 flex-shrink-0" size={18} />
        <p className="text-sm font-medium text-green-800">
          تم حفظ العذر — تم تسجيله كخروج معذور
        </p>
      </div>
    </motion.div>
  )
}
