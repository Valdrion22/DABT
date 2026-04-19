'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode, History, FileText, UserCheck, UserX, Calendar,
  Clock, Users, ChevronRight, TrendingUp, ArrowRight,
  Sparkles, ScanLine, BarChart3, CheckCircle2, XCircle,
  BookOpen, GraduationCap,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n-stub';

interface ScheduleClass {
  id: string;
  period_number: number;
  subject: string;
  grade: string;
  section: string;
  start_time: string;
  end_time: string;
  session_id: string | null;
  attendance_taken: boolean;
  present_count: number;
  total_students: number;
  status: 'past' | 'current' | 'upcoming';
}

// Mock schedule data — replace with real API
const MOCK_SCHEDULE: ScheduleClass[] = [
  { id: '1', period_number: 1, subject: 'Mathematics', grade: '10', section: 'A', start_time: '07:30', end_time: '08:15', session_id: 'sess-1', attendance_taken: true, present_count: 26, total_students: 28, status: 'past' },
  { id: '2', period_number: 2, subject: 'Physics', grade: '10', section: 'B', start_time: '08:20', end_time: '09:05', session_id: 'sess-2', attendance_taken: true, present_count: 24, total_students: 25, status: 'past' },
  { id: '3', period_number: 3, subject: 'Arabic Language', grade: '11', section: 'A', start_time: '09:15', end_time: '10:00', session_id: 'sess-3', attendance_taken: false, present_count: 0, total_students: 30, status: 'current' },
  { id: '4', period_number: 4, subject: 'Chemistry', grade: '10', section: 'A', start_time: '10:10', end_time: '10:55', session_id: 'sess-4', attendance_taken: false, present_count: 0, total_students: 28, status: 'upcoming' },
  { id: '5', period_number: 5, subject: 'English', grade: '11', section: 'B', start_time: '11:00', end_time: '11:45', session_id: 'sess-5', attendance_taken: false, present_count: 0, total_students: 27, status: 'upcoming' },
];

export function AttendancePageClient() {
  const { isRTL } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'schedule' | 'history' | 'reports'>('schedule');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [schedule, setSchedule] = useState<ScheduleClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real schedule from API
  useEffect(() => {
    async function fetchSchedule() {
      try {
        setIsLoading(true);
        const response = await fetch('/api/attendance/schedule');
        const data = await response.json();

        if (data.success) {
          setSchedule(data.schedule);
        } else {
          setError(data.error || 'Failed to load schedule');
        }
      } catch (err) {
        console.error('Error fetching schedule:', err);
        setError('Failed to load schedule');
      } finally {
        setIsLoading(false);
      }
    }

    fetchSchedule();
  }, []);

  const completedClasses = schedule.filter(c => c.attendance_taken);
  const totalPresent = completedClasses.reduce((s, c) => s + c.present_count, 0);
  const totalStudents = completedClasses.reduce((s, c) => s + c.total_students, 0);
  const overallRate = totalStudents > 0 ? Math.round((totalPresent / totalStudents) * 100) : 0;
  const currentClass = schedule.find(c => c.status === 'current');

  const openScanner = (cls: ScheduleClass) => {
    const url = `/dashboard/attendance/scanner?class=${cls.grade}&section=${cls.section}${cls.session_id ? `&session=${cls.session_id}` : ''}&subject=${encodeURIComponent(cls.subject)}&period=${cls.period_number}&total=${cls.total_students}`;
    router.push(url);
  };

  const tabs = [
    { key: 'schedule' as const, labelEn: 'Schedule', labelAr: 'الجدول', icon: Calendar },
    { key: 'history' as const, labelEn: 'History', labelAr: 'السجل', icon: History },
    { key: 'reports' as const, labelEn: 'Reports', labelAr: 'التقارير', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-slate-600 font-semibold">{isRTL ? 'جاري التحميل...' : 'Loading...'}</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="flex items-center justify-center min-h-screen p-6">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {isRTL ? 'خطأ في التحميل' : 'Loading Error'}
            </h3>
            <p className="text-slate-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors"
            >
              {isRTL ? 'إعادة المحاولة' : 'Retry'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!isLoading && !error && (
        <>
          {/* Hero Header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="relative px-6 pt-8 pb-6">
          {/* Top row */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight mb-1">
                {isRTL ? 'الحضور' : 'Attendance'}
              </h1>
              <p className="text-sm text-white/70 font-medium">
                {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>

            <div className="text-right">
              <div className="text-3xl font-black text-white tabular-nums tracking-tight" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </div>
            </div>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/15 backdrop-blur-xl rounded-2xl border border-white/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
                <span className="text-xs font-bold text-white/70">{isRTL ? 'حاضر' : 'Present'}</span>
              </div>
              <p className="text-2xl font-black text-white tabular-nums">{totalPresent}</p>
            </div>

            <div className="bg-white/15 backdrop-blur-xl rounded-2xl border border-white/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-red-400 shadow-lg shadow-red-400/50" />
                <span className="text-xs font-bold text-white/70">{isRTL ? 'غائب' : 'Absent'}</span>
              </div>
              <p className="text-2xl font-black text-white tabular-nums">{totalStudents - totalPresent}</p>
            </div>

            <div className="bg-white/15 backdrop-blur-xl rounded-2xl border border-white/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-3 h-3 text-white/70" />
                <span className="text-xs font-bold text-white/70">{isRTL ? 'النسبة' : 'Rate'}</span>
              </div>
              <p className="text-2xl font-black text-white tabular-nums">{overallRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200/80">
        <div className="flex px-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex items-center gap-2 px-5 py-4 text-sm font-bold transition-colors ${
                  isActive ? 'text-purple-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={2.5} />
                <span>{isRTL ? tab.labelAr : tab.labelEn}</span>
                {isActive && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600 rounded-full"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'schedule' && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Current class CTA */}
              {currentClass && !currentClass.attendance_taken && (
                <motion.button
                  onClick={() => openScanner(currentClass)}
                  whileTap={{ scale: 0.98 }}
                  className="w-full relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-purple-500 to-violet-600 p-5 text-left shadow-xl shadow-purple-500/20"
                >
                  {/* Animated glow */}
                  <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                  </div>

                  <div className="relative flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="relative">
                          <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-40" />
                          <div className="relative w-2.5 h-2.5 rounded-full bg-white" />
                        </div>
                        <span className="text-xs font-black text-white/80 uppercase tracking-wider">
                          {isRTL ? 'الحصة الحالية' : 'Current Class'}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-white mb-1" style={{ fontFamily: 'Cairo, system-ui, sans-serif' }}>
                        {currentClass.subject}
                      </h3>
                      <p className="text-sm text-white/70 font-semibold">
                        {isRTL ? 'الصف' : 'Grade'} {currentClass.grade}-{currentClass.section} · {currentClass.total_students} {isRTL ? 'طالب' : 'students'}
                      </p>
                    </div>

                    <div className="flex-shrink-0 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-lg">
                        <ScanLine className="w-7 h-7 text-purple-600" strokeWidth={2.5} />
                      </div>
                    </div>
                  </div>

                  <div className="relative mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30">
                    <QrCode className="w-5 h-5 text-white" strokeWidth={2.5} />
                    <span className="text-sm font-black text-white uppercase tracking-wide">
                      {isRTL ? 'ابدأ مسح الحضور' : 'Take Attendance'}
                    </span>
                    <ArrowRight className={`w-4 h-4 text-white ${isRTL ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                  </div>
                </motion.button>
              )}

              {/* Schedule list */}
              <div className="space-y-3">
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider px-1">
                  {isRTL ? 'جدول اليوم' : "Today's Schedule"}
                </h2>

                {schedule.map((cls, idx) => {
                  const isCurrent = cls.status === 'current';
                  const isPast = cls.status === 'past';
                  const canTakeAttendance = !cls.attendance_taken && (isCurrent || isPast);

                  return (
                    <motion.div
                      key={cls.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                        isCurrent
                          ? 'bg-white border-purple-200 shadow-lg shadow-purple-500/10 ring-2 ring-purple-500/20'
                          : isPast
                          ? 'bg-white/60 border-slate-200 opacity-80'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                      }`}
                    >
                      {/* Current class indicator strip */}
                      {isCurrent && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-violet-500" />
                      )}

                      <div className="p-4">
                        <div className="flex items-center gap-4">
                          {/* Period badge */}
                          <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center ${
                            isCurrent
                              ? 'bg-gradient-to-br from-purple-500 to-violet-600'
                              : isPast
                              ? 'bg-slate-100'
                              : 'bg-slate-50 border border-slate-200'
                          }`}>
                            <span className={`text-[10px] font-bold uppercase ${
                              isCurrent ? 'text-white/70' : 'text-slate-400'
                            }`}>
                              {isRTL ? 'ح' : 'P'}
                            </span>
                            <span className={`text-lg font-black -mt-0.5 tabular-nums ${
                              isCurrent ? 'text-white' : isPast ? 'text-slate-500' : 'text-slate-700'
                            }`}>
                              {cls.period_number}
                            </span>
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <h3 className={`text-base font-bold truncate ${
                                isPast ? 'text-slate-500' : 'text-slate-900'
                              }`} style={{ fontFamily: 'Cairo, system-ui, sans-serif' }}>
                                {cls.subject}
                              </h3>
                              {isCurrent && (
                                <span className="flex-shrink-0 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase">
                                  {isRTL ? 'الآن' : 'NOW'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                              <span className="tabular-nums">{cls.start_time} - {cls.end_time}</span>
                              <span>·</span>
                              <span>{isRTL ? 'الصف' : 'Grade'} {cls.grade}-{cls.section}</span>
                              <span>·</span>
                              <Users className="w-3 h-3" />
                              <span>{cls.total_students}</span>
                            </div>
                          </div>

                          {/* Action */}
                          <div className="flex-shrink-0">
                            {cls.attendance_taken ? (
                              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" strokeWidth={2.5} />
                                <span className="text-sm font-black text-emerald-700 tabular-nums">
                                  {cls.present_count}/{cls.total_students}
                                </span>
                              </div>
                            ) : canTakeAttendance ? (
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => openScanner(cls)}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-shadow"
                              >
                                <QrCode className="w-4 h-4" strokeWidth={2.5} />
                                <span className="text-xs font-black uppercase tracking-wide whitespace-nowrap">
                                  {isRTL ? 'مسح' : 'Scan'}
                                </span>
                              </motion.button>
                            ) : (
                              <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-400">
                                  {isRTL ? 'لاحقاً' : 'Later'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center mb-4">
                  <History className="w-10 h-10 text-slate-300" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-400 mb-1">
                  {isRTL ? 'سجل الحضور' : 'Attendance History'}
                </h3>
                <p className="text-sm text-slate-300 max-w-xs">
                  {isRTL ? 'سيظهر سجل الحضور السابق هنا' : 'Past attendance records will appear here'}
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center mb-4">
                  <BarChart3 className="w-10 h-10 text-slate-300" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-400 mb-1">
                  {isRTL ? 'التقارير' : 'Reports'}
                </h3>
                <p className="text-sm text-slate-300 max-w-xs">
                  {isRTL ? 'ستظهر تقارير الحضور هنا' : 'Attendance reports will appear here'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
