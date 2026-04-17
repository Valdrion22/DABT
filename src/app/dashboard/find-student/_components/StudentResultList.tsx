'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { StudentResultCard } from './StudentResultCard'
import type { StudentSearchResult } from '../_types'

interface StudentResultListProps {
  students: StudentSearchResult[]
  selectedStudentId: string | null
  onSelectStudent: (studentId: string) => void
}

export function StudentResultList({
  students,
  selectedStudentId,
  onSelectStudent,
}: StudentResultListProps) {
  const prefersReduced = useReducedMotion()

  return (
    <div className="space-y-2" role="listbox" aria-label="نتائج البحث">
      {students.map((student, index) => (
        <motion.div
          key={student.id}
          role="option"
          aria-selected={selectedStudentId === student.id}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReduced ? 0.1 : 0.2,
            delay: index * 0.04,
            ease: 'easeOut',
          }}
        >
          <StudentResultCard
            student={student}
            onClick={() => onSelectStudent(student.id)}
            isSelected={selectedStudentId === student.id}
          />
        </motion.div>
      ))}
    </div>
  )
}
