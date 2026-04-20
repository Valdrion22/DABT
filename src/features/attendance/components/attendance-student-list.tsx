'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, UserCheck, UserX, Search, QrCode, Clock, TrendingUp, Award, AlertCircle } from 'lucide-react';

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
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between mb-3">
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
              
              {/* Quick stats cards */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-2 mb-1">
                    <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      {isRTL ? 'حاضر' : 'Present'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{presentCount}</p>
                </div>
                
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-2 mb-1">
                    <UserX className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                      {isRTL ? 'غائب' : 'Absent'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{absentCount}</p>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      {isRTL ? 'النسبة' : 'Rate'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                    {Math.round((presentCount / students.length) * 100)}%
                  </p>
                </div>
              </div>
            </div>



            {/* Search */}
            <div className="px-6 py-3">
              <div className="relative">
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث عن طالب...' : 'Search student...'}
                  className={`w-full h-11 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-6 pb-3">
              <div className="flex gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'all'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-md'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'الكل' : 'All'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'all' 
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}>
                    {students.length}
                  </span>
                </button>
                <button
                  onClick={() => setFilterMode('present')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'present'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-md'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'حاضر' : 'Present'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'present' 
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' 
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}>
                    {presentCount}
                  </span>
                </button>
                <button
                  onClick={() => setFilterMode('absent')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'absent'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-md'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'غائب' : 'Absent'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'absent' 
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}>
                    {absentCount}
                  </span>
                </button>
              </div>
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
                            w-full p-4 rounded-xl text-left transition-all relative overflow-hidden
                            ${
                              student.isPresent
                                ? 'bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border-2 border-emerald-200 dark:border-emerald-800'
                                : 'bg-white dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-md'
                            }
                            ${isExpanded ? 'shadow-xl ring-2 ring-purple-500 ring-offset-2' : ''}
                          `}
                        >
                          {/* Gradient overlay for present students */}
                          {student.isPresent && (
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
                          )}
                          
                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3 flex-1">
                              {/* Status Icon */}
                              <div
                                className={`
                                w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all
                                ${
                                  student.isPresent
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                    : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400'
                                }
                              `}
                              >
                                {student.isPresent ? (
                                  <UserCheck className="w-6 h-6" />
                                ) : (
                                  <UserX className="w-6 h-6" />
                                )}
                              </div>

                              {/* Student Info */}
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-zinc-900 dark:text-white truncate">
                                  {student[isRTL ? 'nameAr' : 'nameEn']}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {student.studentId}
                                  </span>
                                  {student.isPresent && (
                                    <>
                                      <span className="text-zinc-300 dark:text-zinc-600">•</span>
                                      <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                        <Clock className="w-3 h-3" />
                                        <span className="text-xs font-medium">
                                          {student.scannedAt && new Date(student.scannedAt).toLocaleTimeString(
                                            isRTL ? 'ar' : 'en',
                                            { hour: '2-digit', minute: '2-digit' }
                                          )}
                                        </span>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Status badge */}
                            {student.isPresent ? (
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                  {isRTL ? 'حاضر' : 'Present'}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                                <AlertCircle className="w-3 h-3 text-red-600 dark:text-red-400" />
                                <span className="text-xs font-semibold text-red-700 dark:text-red-300">
                                  {isRTL ? 'غائب' : 'Absent'}
                                </span>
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
                              <div className="pt-3 space-y-2">
                                <motion.button
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleMarkPresentClick(student.id)}
                                  className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/40 transition-all relative overflow-hidden group"
                                >
                                  {/* Shimmer effect */}
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                                  
                                  <QrCode className="w-6 h-6 relative z-10" />
                                  <span className="relative z-10">
                                    {isRTL ? 'مسح QR لتعليم حاضر' : 'Scan QR to Mark Present'}
                                  </span>
                                </motion.button>
                                
                                {/* Info text */}
                                <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 px-4">
                                  {isRTL 
                                    ? 'سيتم فتح الماسح الضوئي لتأكيد حضور الطالب'
                                    : 'Scanner will open to confirm student presence'}
                                </p>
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
