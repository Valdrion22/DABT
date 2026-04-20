'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, UserCheck, UserX, Search, QrCode } from 'lucide-react';

// Define AttendanceStudent type locally since it's not exported from scanner-client
interface AttendanceStudent {
  id: string;
  personId: number;
  nameEn: string;
  nameAr: string;
  studentId: string;
  grade: string;
  section: string;
  isPresent: boolean;
  scannedAt?: string;
}

interface AttendanceStudentListProps {
  students: AttendanceStudent[];
  presentCount: number;
  absentCount: number;
  isOpen: boolean;
  onClose: () => void;
  onMarkPresent: (studentId: string) => void;
  locale: 'en' | 'ar';
}

type FilterMode = 'all' | 'present' | 'absent';

export function AttendanceStudentList({
  students,
  presentCount,
  absentCount,
  isOpen,
  onClose,
  onMarkPresent,
  locale,
}: AttendanceStudentListProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  const isRTL = locale === 'ar';

  // Filter students based on mode and search
  const filteredStudents = useMemo(() => {
    let filtered = students;

    // Apply filter mode
    if (filterMode === 'present') {
      filtered = filtered.filter((s) => s.isPresent);
    } else if (filterMode === 'absent') {
      filtered = filtered.filter((s) => !s.isPresent);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.nameEn.toLowerCase().includes(query) ||
          s.nameAr.includes(query) ||
          s.studentId.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [students, filterMode, searchQuery]);

  const handleStudentClick = (studentId: string) => {
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
    } else {
      setExpandedStudentId(studentId);
    }
  };

  const handleMarkPresentClick = (studentId: string) => {
    onMarkPresent(studentId);
    setExpandedStudentId(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-white dark:bg-zinc-900 rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                  {isRTL ? 'قائمة الطلاب' : 'Student List'}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {students.length} {isRTL ? 'طالب' : 'students'}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
              </motion.button>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 px-6 py-4 bg-zinc-50 dark:bg-zinc-800/50">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                  {presentCount}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {isRTL ? 'حاضر' : 'Present'}
                </span>
              </div>

              <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700" />

              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                  {absentCount}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {isRTL ? 'غائب' : 'Absent'}
                </span>
              </div>

              <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700" />

              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                  {Math.round((presentCount / students.length) * 100)}%
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {isRTL ? 'نسبة' : 'Rate'}
                </span>
              </div>
            </div>

            {/* Search */}
            <div className="px-6 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'بحث...' : 'Search...'}
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 px-6 pb-3">
              <button
                onClick={() => setFilterMode('all')}
                className={`
                  flex-1 h-9 rounded-lg text-sm font-medium transition-all
                  ${
                    filterMode === 'all'
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }
                `}
              >
                {isRTL ? 'الكل' : 'All'} ({students.length})
              </button>
              <button
                onClick={() => setFilterMode('present')}
                className={`
                  flex-1 h-9 rounded-lg text-sm font-medium transition-all
                  ${
                    filterMode === 'present'
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }
                `}
              >
                {isRTL ? 'حاضر' : 'Present'} ({presentCount})
              </button>
              <button
                onClick={() => setFilterMode('absent')}
                className={`
                  flex-1 h-9 rounded-lg text-sm font-medium transition-all
                  ${
                    filterMode === 'absent'
                      ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }
                `}
              >
                {isRTL ? 'غائب' : 'Absent'} ({absentCount})
              </button>
            </div>

            {/* Student List */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {filteredStudents.map((student, index) => {
                    const isExpanded = expandedStudentId === student.id;
                    const isAbsent = !student.isPresent;

                    return (
                      <motion.div
                        key={student.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.02 }}
                        className="relative"
                      >
                        {/* Student Card */}
                        <motion.button
                          layout
                          onClick={() => handleStudentClick(student.id)}
                          disabled={!isAbsent}
                          className={`
                            w-full p-4 rounded-xl text-left transition-all
                            ${
                              student.isPresent
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }
                            ${isExpanded ? 'shadow-lg' : ''}
                          `}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {/* Status Icon */}
                              <div
                                className={`
                                w-10 h-10 rounded-full flex items-center justify-center
                                ${
                                  student.isPresent
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-zinc-300 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                                }
                              `}
                              >
                                {student.isPresent ? (
                                  <UserCheck className="w-5 h-5" />
                                ) : (
                                  <UserX className="w-5 h-5" />
                                )}
                              </div>

                              {/* Student Info */}
                              <div>
                                <p className="font-semibold text-zinc-900 dark:text-white">
                                  {student[isRTL ? 'nameAr' : 'nameEn']}
                                </p>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                  {student.studentId}
                                </p>
                              </div>
                            </div>

                            {/* Time badge for present students */}
                            {student.isPresent && student.scannedAt && (
                              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                {new Date(student.scannedAt).toLocaleTimeString(
                                  isRTL ? 'ar' : 'en',
                                  { hour: '2-digit', minute: '2-digit' }
                                )}
                              </div>
                            )}
                          </div>
                        </motion.button>

                        {/* Expanded Actions */}
                        <AnimatePresence>
                          {isExpanded && isAbsent && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-2">
                                <motion.button
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleMarkPresentClick(student.id)}
                                  className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all"
                                >
                                  <QrCode className="w-5 h-5" />
                                  <span>
                                    {isRTL ? 'مسح QR لتعليم حاضر' : 'Scan QR to Mark Present'}
                                  </span>
                                </motion.button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Empty State */}
                {filteredStudents.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-zinc-400" />
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 font-medium">
                      {isRTL ? 'لا توجد نتائج' : 'No results found'}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
