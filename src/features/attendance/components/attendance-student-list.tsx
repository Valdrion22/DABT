'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserCheck, UserX, Search, Clock, TrendingUp, Award, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/language-context';

// Define AttendanceStudent type locally
interface AttendanceStudent {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  cardToken?: string;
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
}

type FilterMode = 'all' | 'present' | 'absent';

export function AttendanceStudentList({
  students,
  presentCount,
  absentCount,
  isOpen,
  onClose,
  onMarkPresent,
}: AttendanceStudentListProps) {
  const { language } = useLanguage();
  const locale = language as 'en' | 'ar';
  const isRTL = locale === 'ar';
  
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  // Filter students based on mode and search - memoized with proper deps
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

  // Memoized handlers to prevent re-renders
  const handleStudentClick = useCallback((studentId: string) => {
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
    } else {
      setExpandedStudentId(studentId);
    }
  }, [expandedStudentId]);

  const handleMarkPresentClick = useCallback((studentId: string) => {
    onMarkPresent(studentId);
    setExpandedStudentId(null);
  }, [onMarkPresent]);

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
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </div>

            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {isRTL ? 'قائمة الطلاب' : 'Student List'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {students.length} {isRTL ? 'طالب' : 'students'}
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </motion.button>
              </div>
              
              {/* Quick stats cards - Horizontal slider */}
              <div className="overflow-x-auto scrollbar-hide">
                <div className="flex gap-3 pb-2 px-1" style={{ width: 'max-content' }}>
                  <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCheck className="w-5 h-5 text-emerald-600" />
                      <span className="text-sm text-emerald-600 font-medium">
                        {isRTL ? 'حاضر' : 'Present'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
                  </div>
                  
                  <div className="bg-red-50 rounded-xl p-4 border border-red-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <UserX className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-600 font-medium">
                        {isRTL ? 'غائب' : 'Absent'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-red-700">{absentCount}</p>
                  </div>
                  
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      <span className="text-sm text-purple-600 font-medium">
                        {isRTL ? 'النسبة' : 'Rate'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-purple-700">
                      {Math.round((presentCount / students.length) * 100)}%
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-blue-600 font-medium">
                        {isRTL ? 'المجموع' : 'Total'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-blue-700">{students.length}</p>
                  </div>

                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-amber-600" />
                      <span className="text-sm text-amber-600 font-medium">
                        {isRTL ? 'متأخر' : 'Late'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-amber-700">
                      {students.filter(s => s.scannedAt && new Date(s.scannedAt).getHours() > 7).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>



            {/* Search */}
            <div className="px-6 py-3">
              <div className="relative">
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث عن طالب...' : 'Search student...'}
                  className={`w-full h-11 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} rounded-xl bg-gray-100 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-6 pb-3">
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'all'
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'الكل' : 'All'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'all' 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-gray-200 text-gray-600'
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
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'حاضر' : 'Present'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'present' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-gray-200 text-gray-600'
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
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'غائب' : 'Absent'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'absent' 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {absentCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Student List - Optimized */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="space-y-2">
                {filteredStudents.map((student, index) => {
                  const isExpanded = expandedStudentId === student.id;
                  const isAbsent = !student.isPresent;

                  return (
                    <div
                      key={student.id}
                      className="relative"
                    >
                      {/* Student Card - Simplified animations */}
                      <button
                        onClick={() => handleStudentClick(student.id)}
                        disabled={!isAbsent}
                        className={`
                          w-full p-4 rounded-xl text-left transition-colors relative overflow-hidden
                          ${
                            student.isPresent
                              ? 'bg-emerald-50 border-2 border-emerald-200'
                              : 'bg-white border-2 border-gray-200 hover:border-purple-300'
                          }
                          ${isExpanded ? 'ring-2 ring-purple-500 ring-offset-2' : ''}
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            {/* Status Icon - Simplified */}
                            <div
                              className={`
                              w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
                              ${
                                student.isPresent
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-gray-200 text-gray-500'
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
                              <p className="font-bold text-gray-900 truncate">
                                {student[isRTL ? 'nameAr' : 'nameEn']}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-500">
                                  {student.studentId}
                                </span>
                                {student.isPresent && student.scannedAt && (
                                  <>
                                    <span className="text-gray-300">•</span>
                                    <div className="flex items-center gap-1 text-emerald-600">
                                      <Clock className="w-3 h-3" />
                                      <span className="text-xs font-medium">
                                        {new Date(String(student.scannedAt)).toLocaleTimeString(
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

                          {/* Status badge - Simplified */}
                          {student.isPresent ? (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 border border-emerald-200">
                              <div className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span className="text-xs font-semibold text-emerald-700">
                                {isRTL ? 'حاضر' : 'Present'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200">
                              <AlertCircle className="w-3 h-3 text-red-600" />
                              <span className="text-xs font-semibold text-red-700">
                                {isRTL ? 'غائب' : 'Absent'}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>

                      {/* Expanded Actions - Simple mark present button */}
                      {isExpanded && isAbsent && (
                        <div className="pt-3 space-y-2">
                          <button
                            onClick={() => handleMarkPresentClick(student.id)}
                            className="w-full h-14 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-3 transition-colors"
                          >
                            <UserCheck className="w-6 h-6" />
                            <span>
                              {isRTL ? 'تعليم حاضر' : 'Mark Present'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Empty State */}
                {filteredStudents.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 font-medium">
                      {isRTL ? 'لا توجد نتائج' : 'No results found'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
