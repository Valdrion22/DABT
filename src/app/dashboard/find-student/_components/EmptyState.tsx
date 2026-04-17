'use client'

import { motion } from 'framer-motion'
import { Search, Sparkles, Users } from 'lucide-react'

interface EmptyStateProps {
  type: 'initial' | 'no-results'
  query?: string
}

export function EmptyState({ type, query }: EmptyStateProps) {
  if (type === 'initial') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="py-16 text-center"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1, type: 'spring', stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-100 to-purple-100 mb-6 relative"
        >
          <Search className="w-9 h-9 text-blue-600" strokeWidth={2} />
          
          {/* Floating sparkles */}
          <motion.div
            animate={{
              y: [-2, 2, -2],
              rotate: [0, 5, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -top-2 -right-2"
          >
            <Sparkles className="w-5 h-5 text-purple-500" fill="currentColor" />
          </motion.div>
        </motion.div>

        <h3 className="text-lg font-semibold text-zinc-900 mb-2">
          ابحث عن طالب
        </h3>
        <p className="text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
          ابدأ بكتابة اسم الطالب للبحث عنه وطلبه
        </p>

        {/* Decorative hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100"
        >
          <Users className="w-4 h-4 text-blue-600" />
          <span className="text-xs text-blue-700 font-medium">
            يمكنك طلب طلاب حصتك فقط
          </span>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="py-16 text-center"
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
        className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-zinc-100 to-zinc-200 mb-6"
      >
        <Search className="w-9 h-9 text-zinc-400" strokeWidth={2} />
      </motion.div>

      <h3 className="text-lg font-semibold text-zinc-900 mb-2">
        لا توجد نتائج
      </h3>
      <p className="text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
        لم نجد أي طالب يطابق "{query}"
      </p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 text-xs text-zinc-400"
      >
        جرب البحث باسم آخر أو تأكد من الإملاء
      </motion.div>
    </motion.div>
  )
}
