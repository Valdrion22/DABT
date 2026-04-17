/**
 * Student List Dock Component
 * Shows present/absent students with toggle functionality
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserCheck, UserX, Check, X, QrCode } from 'lucide-react';

export interface Student {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  isPresent: boolean;
}

interface StudentListDockProps {
  students: Student[];
  presentCount: number;
  absentCount: number;
  onTogglePresence: (studentId: string) => void;
  onRequestScan: (studentId: string, action: 'mark-present' | 'mark-absent') => void;
  locale?: 'en' | 'ar';
  isOpen: boolean;
  onClose: () => void;
}

export function StudentListDock({
  students,
  presentCount,
  absentCount,
  onTogglePresence,
  onRequestScan,
  locale = 'en',
  isOpen,
  onClose,
}: StudentListDockProps) {
  const [view, setView] = useState<'all' | 'present' | 'absent'>('all');

  const filteredStudents = students.filter((s) => {
    if (view === 'present') return s.isPresent;
    if (view === 'absent') return !s.isPresent;
    return true;
  });

  const isRTL = locale === 'ar';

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
            className="fixed inset-0 bg-black/50 z-40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl z-50 max-h-[80vh] flex flex-col"
            dir={isRTL ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="flex-shrink-0 px-6 py-4 border-b">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-zinc-900">
                  {isRTL ? 'قائمة الطلاب' : 'Student List'}
                </h2>
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-700" />
                </button>
              </div>

              {/* Stats */}
              <div className="flex gap-2 mb-4">
                <div className="flex-1 bg-green-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <UserCheck className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-medium text-green-700">
                      {isRTL ? 'حاضر' : 'Present'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-green-900">{presentCount}</div>
                </div>
                <div className="flex-1 bg-red-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <UserX className="w-4 h-4 text-red-600" />
                    <span className="text-xs font-medium text-red-700">
                      {isRTL ? 'غائب' : 'Absent'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-red-900">{absentCount}</div>
                </div>
              </div>

              {/* View Toggle */}
              <div className="flex gap-2">
                <button
                  onClick={() => setView('all')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                    view === 'all'
                      ? 'bg-purple-500 text-white shadow-lg'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  <Users className="w-4 h-4 inline-block mr-1" />
                  {isRTL ? 'الكل' : 'All'}
                </button>
                <button
                  onClick={() => setView('present')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                    view === 'present'
                      ? 'bg-green-500 text-white shadow-lg'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  <UserCheck className="w-4 h-4 inline-block mr-1" />
                  {isRTL ? 'حاضر' : 'Present'}
                </button>
                <button
                  onClick={() => setView('absent')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                    view === 'absent'
                      ? 'bg-red-500 text-white shadow-lg'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  <UserX className="w-4 h-4 inline-block mr-1" />
                  {isRTL ? 'غائب' : 'Absent'}
                </button>
              </div>
            </div>

            {/* Student List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-2">
                {filteredStudents.map((student) => (
                  <motion.div
                    key={student.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      student.isPresent
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-zinc-900">
                          {isRTL ? student.nameAr : student.nameEn}
                        </div>
                        <div className="text-sm text-zinc-500">{student.studentId}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Status Badge */}
                        <div
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            student.isPresent
                              ? 'bg-green-500 text-white'
                              : 'bg-red-500 text-white'
                          }`}
                        >
                          {student.isPresent
                            ? isRTL
                              ? 'حاضر'
                              : 'Present'
                            : isRTL
                            ? 'غائب'
                            : 'Absent'}
                        </div>

                        {/* Action Button */}
                        {student.isPresent ? (
                          <button
                            onClick={() => onRequestScan(student.id, 'mark-absent')}
                            className="w-10 h-10 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-colors"
                            title={isRTL ? 'مسح 2 طلاب لتعليم غائب' : 'Scan 2 students to mark absent'}
                          >
                            <QrCode className="w-5 h-5 text-red-600" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onRequestScan(student.id, 'mark-present')}
                            className="w-10 h-10 rounded-full bg-green-100 hover:bg-green-200 flex items-center justify-center transition-colors"
                            title={isRTL ? 'مسح QR لتعليم حاضر' : 'Scan QR to mark present'}
                          >
                            <QrCode className="w-5 h-5 text-green-600" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {filteredStudents.length === 0 && (
                  <div className="text-center py-12 text-zinc-400">
                    {view === 'present' && (isRTL ? 'لا يوجد طلاب حاضرون' : 'No present students')}
                    {view === 'absent' && (isRTL ? 'لا يوجد طلاب غائبون' : 'No absent students')}
                    {view === 'all' && (isRTL ? 'لا يوجد طلاب' : 'No students')}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 px-6 py-4 border-t bg-zinc-50">
              <div className="text-xs text-zinc-500 text-center">
                {isRTL ? (
                  <>
                    <div className="mb-1">• لتعليم غائب حاضر: امسح QR الخاص به</div>
                    <div>• لتعليم حاضر غائب: امسح 2 طلاب من الغائبين</div>
                  </>
                ) : (
                  <>
                    <div className="mb-1">• To mark absent as present: Scan their QR code</div>
                    <div>• To mark present as absent: Scan 2 absent students' cards</div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
