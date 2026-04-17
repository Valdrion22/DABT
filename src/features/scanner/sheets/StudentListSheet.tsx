/**
 * Student list sheet with search and toggle
 */

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useState, useMemo } from 'react';
import { StudentRow } from './StudentRow';
import { SearchField } from './SearchField';
import type { Student } from '../hooks/useStudentRoster';

interface StudentListSheetProps {
  isOpen: boolean;
  students: Student[];
  presentCount: number;
  absentCount: number;
  percentage: number;
  onToggle: (studentId: string) => void;
  onSave: () => void;
  onDiscard: () => void;
  onClose: () => void;
  locale: 'en' | 'ar';
}

export function StudentListSheet({
  isOpen,
  students,
  presentCount,
  absentCount,
  percentage,
  onToggle,
  onSave,
  onDiscard,
  onClose,
  locale,
}: StudentListSheetProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const content = {
    en: {
      title: 'Student List',
      present: 'Present',
      absent: 'Absent',
      discard: 'Discard Changes',
      save: 'Save & Return',
    },
    ar: {
      title: 'قائمة الطلاب',
      present: 'حاضر',
      absent: 'غائب',
      discard: 'تراجع عن التغييرات',
      save: 'حفظ والعودة',
    },
  };

  const text = content[locale];

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;

    const query = searchQuery.toLowerCase();
    return students.filter(
      (student) =>
        student.nameEn.toLowerCase().includes(query) ||
        student.nameAr.includes(query) ||
        student.studentId.toLowerCase().includes(query)
    );
  }, [students, searchQuery]);

  const presentStudents = filteredStudents.filter((s) => s.isPresent);
  const absentStudents = filteredStudents.filter((s) => !s.isPresent);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(11, 11, 15, 0.4)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col overflow-hidden rounded-t-[20px]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-lg)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 30,
            }}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div
                className="h-1 w-9 rounded-full"
                style={{ backgroundColor: 'var(--text-tertiary)' }}
              />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-3">
                <h2
                  className="text-md font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {text.title}
                </h2>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--mode-active-bg)',
                    color: 'var(--mode-active)',
                  }}
                >
                  {presentCount} / {students.length} · {percentage}%
                </span>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/5"
                aria-label="Close"
              >
                <X className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            {/* Search */}
            <div className="px-4 py-3">
              <SearchField
                value={searchQuery}
                onChange={setSearchQuery}
                locale={locale}
              />
            </div>

            {/* Student list */}
            <div className="flex-1 overflow-y-auto">
              {/* Present section */}
              {presentStudents.length > 0 && (
                <div>
                  <div
                    className="sticky top-0 z-10 flex items-center justify-between px-4 py-2"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--success-500)' }}
                    >
                      {text.present}
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--success-500)' }}
                    >
                      {presentStudents.length}
                    </span>
                  </div>
                  {presentStudents.map((student) => (
                    <StudentRow
                      key={student.id}
                      student={student}
                      onToggle={onToggle}
                      locale={locale}
                    />
                  ))}
                </div>
              )}

              {/* Absent section */}
              {absentStudents.length > 0 && (
                <div>
                  <div
                    className="sticky top-0 z-10 flex items-center justify-between px-4 py-2"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--danger-500)' }}
                    >
                      {text.absent}
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--danger-500)' }}
                    >
                      {absentStudents.length}
                    </span>
                  </div>
                  {absentStudents.map((student) => (
                    <StudentRow
                      key={student.id}
                      student={student}
                      onToggle={onToggle}
                      locale={locale}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="flex gap-3 border-t p-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <button
                onClick={onDiscard}
                className="rounded-[14px] px-4 py-3 text-base font-medium transition-colors"
                style={{
                  color: 'var(--danger-500)',
                  backgroundColor: 'transparent',
                }}
              >
                {text.discard}
              </button>
              <button
                onClick={onSave}
                className="flex-1 rounded-[14px] px-4 py-3 text-base font-semibold text-white transition-transform active:scale-98"
                style={{
                  backgroundColor: 'var(--mode-active)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {text.save}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
