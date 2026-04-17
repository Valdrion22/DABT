/**
 * Individual student row with toggle
 */

import { Check, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Student } from '../hooks/useStudentRoster';

interface StudentRowProps {
  student: Student;
  onToggle: (studentId: string) => void;
  locale: 'en' | 'ar';
}

export function StudentRow({ student, onToggle, locale }: StudentRowProps) {
  const displayName = locale === 'ar' ? student.nameAr : student.nameEn;

  return (
    <motion.button
      onClick={() => onToggle(student.id)}
      className="flex w-full items-center gap-3 border-b px-4 py-4 transition-colors hover:bg-black/[0.02] active:bg-black/[0.04]"
      style={{ borderColor: 'var(--border-hairline)' }}
      layout
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 26,
      }}
    >
      {/* Avatar */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: student.isPresent
            ? 'var(--mode-active-bg)'
            : 'var(--bg-muted)',
          color: student.isPresent ? 'var(--mode-active)' : 'var(--text-tertiary)',
        }}
      >
        {student.avatarUrl ? (
          <img
            src={student.avatarUrl}
            alt=""
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          displayName.charAt(0).toUpperCase()
        )}
      </div>

      {/* Name and ID */}
      <div className="flex-1 text-start">
        <p
          className="text-base font-medium"
          style={{ color: 'var(--text-primary)' }}
        >
          {displayName}
        </p>
        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
          {student.studentId}
        </p>
      </div>

      {/* Status icon */}
      <div
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: student.isPresent
            ? 'var(--success-500)'
            : 'var(--bg-muted)',
        }}
      >
        {student.isPresent ? (
          <Check className="h-4 w-4 text-white" />
        ) : (
          <Minus className="h-4 w-4" style={{ color: 'var(--text-tertiary)' }} />
        )}
      </div>
    </motion.button>
  );
}
