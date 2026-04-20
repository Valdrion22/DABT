"use client";

/**
 * Scanner UI Demo Page
 * 
 * Showcases the premium glass/apple UI components for the attendance scanner.
 * This is a visual demo only - no actual scanning functionality.
 * 
 * Components demonstrated:
 * - AttendanceModeSwitcher (long-press mode toggle)
 * - AttendanceStudentList (bottom sheet with filters)
 * - AttendanceDoneButton (animated completion button)
 */

import { useState } from 'react';
import { AttendanceModeSwitcher } from '@/features/attendance/components/attendance-mode-switcher';
import { AttendanceStudentList } from '@/features/attendance/components/attendance-student-list';
import { AttendanceDoneButton } from '@/features/attendance/components/attendance-done-button';
import type { ScanType } from '@/features/scanner/lib/mode-config';

// Mock student data
const mockStudents = [
  {
    id: '1',
    personId: 1001,
    nameEn: 'Ahmed Salem Mohamed',
    nameAr: 'أحمد سالم محمد',
    studentId: 'S001',
    grade: '10',
    section: 'A',
    isPresent: true,
    scannedAt: new Date().toISOString(),
  },
  {
    id: '2',
    personId: 1002,
    nameEn: 'Fatima Ali Hassan',
    nameAr: 'فاطمة علي حسن',
    studentId: 'S002',
    grade: '10',
    section: 'A',
    isPresent: true,
    scannedAt: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: '3',
    personId: 1003,
    nameEn: 'Omar Abdullah Rashid',
    nameAr: 'عمر عبدالله راشد',
    studentId: 'S003',
    grade: '10',
    section: 'A',
    isPresent: false,
  },
  {
    id: '4',
    personId: 1004,
    nameEn: 'Maryam Khalid Said',
    nameAr: 'مريم خالد سعيد',
    studentId: 'S004',
    grade: '10',
    section: 'A',
    isPresent: true,
    scannedAt: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: '5',
    personId: 1005,
    nameEn: 'Youssef Ibrahim Ali',
    nameAr: 'يوسف إبراهيم علي',
    studentId: 'S005',
    grade: '10',
    section: 'A',
    isPresent: false,
  },
  {
    id: '6',
    personId: 1006,
    nameEn: 'Aisha Mohammed Salim',
    nameAr: 'عائشة محمد سالم',
    studentId: 'S006',
    grade: '10',
    section: 'A',
    isPresent: true,
    scannedAt: new Date(Date.now() - 180000).toISOString(),
  },
];

export default function ScannerUIDemo() {
  const [scanMode, setScanMode] = useState<ScanType>('multi');
  const [locale, setLocale] = useState<'en' | 'ar'>('en');
  const [students, setStudents] = useState(mockStudents);
  const [showStudentList, setShowStudentList] = useState(false);

  const presentCount = students.filter(s => s.isPresent).length;
  const absentCount = students.filter(s => !s.isPresent).length;

  const handleMarkPresent = (studentId: string) => {
    setStudents(prev => prev.map(s => 
      s.id === studentId 
        ? { ...s, isPresent: true, scannedAt: new Date().toISOString() }
        : s
    ));
    alert(`Student ${studentId} marked present!`);
  };

  const handleDone = async () => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Attendance saved! ${presentCount} present, ${absentCount} absent`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <div className="relative z-10 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-white">
              Scanner UI Demo
            </h1>
            <button
              onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
              className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-all"
            >
              {locale === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
          <p className="text-purple-200 text-sm">
            Showcasing premium glass/apple UI components
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 px-6 pb-32">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Camera viewport mockup */}
          <div className="aspect-square max-w-md mx-auto rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 overflow-hidden relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white/60">
                <div className="w-32 h-32 mx-auto mb-4 border-4 border-dashed border-white/30 rounded-2xl flex items-center justify-center">
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <p className="text-sm">Camera Viewport</p>
                <p className="text-xs mt-2 text-white/40">Mock UI - No scanning</p>
              </div>
            </div>

            {/* Scan line animation */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-scan-line" />
            </div>

            {/* Stats overlay */}
            <div className="absolute top-4 left-4 right-4">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                <div className="flex items-center justify-between text-white">
                  <div>
                    <p className="text-2xl font-bold">{presentCount}/{students.length}</p>
                    <p className="text-xs text-white/60">Scanned</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{Math.round((presentCount / students.length) * 100)}%</p>
                    <p className="text-xs text-white/60">Attendance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Component showcase */}
          <div className="space-y-6">
            {/* Mode Switcher */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Mode Switcher (Long-press to expand)</h3>
              <div className="flex justify-center">
                <AttendanceModeSwitcher
                  currentMode={scanMode}
                  onModeChange={setScanMode}
                  locale={locale}
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Action Buttons</h3>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowStudentList(true)}
                  className="flex-1 h-14 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/30 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>{locale === 'ar' ? 'قائمة الطلاب' : 'Student List'}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs">
                    {presentCount}/{students.length}
                  </span>
                </button>
                <AttendanceDoneButton
                  presentCount={presentCount}
                  totalCount={students.length}
                  onDone={handleDone}
                  locale={locale}
                />
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-500/10 backdrop-blur-xl border border-blue-400/20 rounded-2xl p-6">
              <h3 className="text-blue-200 font-semibold mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Demo Features
              </h3>
              <ul className="text-blue-100 text-sm space-y-1">
                <li>• Glassmorphic design with backdrop blur</li>
                <li>• Long-press mode switcher with smooth animations</li>
                <li>• Bottom sheet student list with search & filters</li>
                <li>• Animated done button with gradient effects</li>
                <li>• Bilingual support (English/Arabic)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Student List Sheet */}
      <AttendanceStudentList
        students={students}
        presentCount={presentCount}
        absentCount={absentCount}
        isOpen={showStudentList}
        onClose={() => setShowStudentList(false)}
        onMarkPresent={handleMarkPresent}
        locale={locale}
      />

      <style jsx>{`
        @keyframes scan-line {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(400px); opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
