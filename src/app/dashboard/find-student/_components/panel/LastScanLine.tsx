'use client'

import { motion } from 'framer-motion'
import { QrCode, Clock } from 'lucide-react'
import { useLastScanTicker } from '../../_hooks/useLastScanTicker'

interface LastScanLineProps {
  lastScanAt?: string
  lastScanClassAr?: string
  lastScanRoomLabel?: string
}

export function LastScanLine({
  lastScanAt,
  lastScanClassAr,
  lastScanRoomLabel,
}: LastScanLineProps) {
  const formattedTime = useLastScanTicker(lastScanAt, 'ar')

  if (!lastScanAt) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="flex items-start gap-3 p-3.5 rounded-xl bg-gradient-to-br from-zinc-50 to-zinc-100/50 border border-zinc-200"
    >
      <div className="w-8 h-8 rounded-lg bg-zinc-200 flex items-center justify-center flex-shrink-0">
        <QrCode className="text-zinc-600" size={16} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="w-3.5 h-3.5 text-zinc-500" />
          <p className="text-xs text-zinc-600 font-medium">آخر مسح</p>
        </div>
        
        <p className="text-sm text-zinc-900 font-semibold mb-0.5">
          {formattedTime}
        </p>
        
        {(lastScanClassAr || lastScanRoomLabel) && (
          <p className="text-xs text-zinc-500">
            {lastScanClassAr}
            {lastScanClassAr && lastScanRoomLabel && ' — '}
            {lastScanRoomLabel}
          </p>
        )}
      </div>
    </motion.div>
  )
}
