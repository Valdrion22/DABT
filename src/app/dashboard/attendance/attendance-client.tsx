'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode, UserCheck, UserX, Calendar,
  Clock, Users, TrendingUp, ArrowRight,
  ScanLine, CheckCircle2, XCircle,
  BookOpen, ChevronRight, Activity, Zap,
  BarChart3, AlertCircle,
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

interface AttendancePageClientProps {
  initialSchedule: ScheduleClass[];
  initialError: string | null;
}

export function AttendancePageClient({ initialSchedule, initialError }: AttendancePageClientProps) {
  const { t, isRTL } = useTranslation();
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [schedule] = useState<ScheduleClass[]>(initialSchedule);
  const [error] = useState<string | null>(initialError);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const completedClasses = schedule.filter(c => c.attendance_taken);
    const totalPresent = completedClasses.reduce((s, c) => s + c.present_count, 0);
    const totalStudents = completedClasses.reduce((s, c) => s + c.total_students, 0);
    const totalAbsent = totalStudents - totalPresent;
    const overallRate = totalStudents > 0 ? Math.round((totalPresent / totalStudents) * 100) : 0;
    const currentClass = schedule.find(c => c.status === 'current');
    const pendingClasses = schedule.filter(c => !c.attendance_taken && (c.status === 'current' || c.status === 'past'));
    const upcomingClasses = schedule.filter(c => c.status === 'upcoming');

    return {
      totalPresent,
      totalAbsent,
      totalStudents,
      overallRate,
      currentClass,
      pendingClasses,
      upcomingClasses,
      completedCount: completedClasses.length,
      totalClasses: schedule.length,
    };
  }, [schedule]);

  const openScanner = (cls: ScheduleClass) => {
    // Navigate to premium scanner page
    const params = new URLSearchParams({
      grade: cls.grade,
      section: cls.section,
      subject: cls.subject,
      period: cls.period_number.toString(),
      sessionId: cls.session_id || ''
    });
    router.push(`/attendance/scanner?${params.toString()}`);
  };

  // Error State
  if (error) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8">
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 rounded-3xl bg-red-100 flex items-center justify-center mb-4">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {t.common.error}
            </h3>
            <p className="text-slate-600 mb-6 max-w-md">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-500/25"
            >
              {t.common.refresh}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">

        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 shadow-2xl shadow-purple-500/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <ScanLine className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                    {t.attendance.title}
                  </p>
                  <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                    {t.attendance.title}
                  </h1>
                </div>
              </div>

              {/* Live Clock */}
              <div className="hidden md:flex flex-col items-end gap-1">
                <div className="text-3xl font-black text-white tabular-nums tracking-tight" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                  {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </div>
                <div className="text-sm text-white/70 font-medium">
                  {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            <p className="text-white/90 text-lg mb-8 max-w-2xl">
              {t.attendance.description}
            </p>

            {/* Current Class CTA */}
            {stats.currentClass && !stats.currentClass.attendance_taken && (
              <button
                onClick={() => openScanner(stats.currentClass!)}
                className="group relative overflow-hidden bg-white hover:bg-white text-purple-600 rounded-[24px] px-8 py-6 shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
              >
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                    <QrCode className="w-8 h-8 text-white" strokeWidth={2.5} />
                  </div>
                  <div className={`${isRTL ? 'text-right' : 'text-left'} flex-1`}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-2xl font-bold text-slate-900">
                        {isRTL ? 'ابدأ مسح الحضور' : 'Take Attendance'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase animate-pulse">
                        {isRTL ? 'الآن' : 'NOW'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      {stats.currentClass.subject} · {isRTL ? 'الصف' : 'Grade'} {stats.currentClass.grade}-{stats.currentClass.section} · {stats.currentClass.total_students} {isRTL ? 'طالب' : 'students'}
                    </p>
                  </div>
                  <ChevronRight className={`w-6 h-6 text-purple-600 group-hover:translate-x-1 transition-transform duration-300 flex-shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                </div>
              </button>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'حاضر' : 'Present'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.totalPresent}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'طالب' : 'students'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <UserX className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'غائب' : 'Absent'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.totalAbsent}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'طالب' : 'students'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'النسبة' : 'Rate'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.overallRate}%</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'معدل الحضور' : 'Attendance'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'الحصص' : 'Classes'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.completedCount}/{stats.totalClasses}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'مكتمل' : 'Completed'}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Schedule Overview - Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm sticky top-24"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{isRTL ? 'ملخص اليوم' : "Today's Summary"}</h2>
                    <p className="text-sm text-slate-600">{isRTL ? 'نظرة عامة سريعة' : 'Quick overview'}</p>
                  </div>
                </div>
              </div>

              {/* Circular Progress */}
              <div className="flex items-center justify-center mb-8">
                <div className="relative">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      className="text-slate-100"
                      cx="96"
                      cy="96"
                      fill="transparent"
                      r="84"
                      stroke="currentColor"
                      strokeWidth="14"
                    />
                    <motion.circle
                      className="text-purple-600"
                      cx="96"
                      cy="96"
                      fill="transparent"
                      r="84"
                      stroke="currentColor"
                      strokeDasharray="528"
                      initial={{ strokeDashoffset: 528 }}
                      animate={{ strokeDashoffset: 528 - (528 * stats.overallRate) / 100 }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: 'spring' }}
                      className="text-5xl font-bold text-slate-900"
                    >
                      {stats.overallRate}%
                    </motion.div>
                    <div className="text-sm text-slate-500 font-semibold mt-1">{isRTL ? 'معدل الحضور' : 'attendance rate'}</div>
                  </div>
                </div>
              </div>

              {/* Status Cards */}
              <div className="space-y-3">
                {stats.pendingClasses.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-amber-50 border-2 border-amber-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-amber-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-amber-900">{isRTL ? 'بحاجة للحضور' : 'Needs Attendance'}</div>
                        <div className="text-xs text-amber-600">{isRTL ? 'حصص لم يؤخذ حضورها' : 'Classes without attendance'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-amber-600">{stats.pendingClasses.length}</div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-green-50 border-2 border-green-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-green-900">{isRTL ? 'حاضرون' : 'Present'}</div>
                      <div className="text-xs text-green-600">{isRTL ? 'إجمالي الطلاب الحاضرين' : 'Total present students'}</div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-green-600">{stats.totalPresent}</div>
                </motion.div>

                {stats.totalAbsent > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-red-50 border-2 border-red-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                        <UserX className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-red-900">{isRTL ? 'غائبون' : 'Absent'}</div>
                        <div className="text-xs text-red-600">{isRTL ? 'إجمالي الطلاب الغائبين' : 'Total absent students'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-red-600">{stats.totalAbsent}</div>
                  </motion.div>
                )}

                {stats.upcomingClasses.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-blue-50 border-2 border-blue-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-blue-900">{isRTL ? 'قادمة' : 'Upcoming'}</div>
                        <div className="text-xs text-blue-600">{isRTL ? 'حصص متبقية اليوم' : 'Remaining classes today'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-blue-600">{stats.upcomingClasses.length}</div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Schedule Table */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{isRTL ? 'جدول اليوم' : "Today's Schedule"}</h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="hidden md:block text-2xl font-black text-slate-400 tabular-nums" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                  {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              {schedule.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-slate-100 bg-slate-50">
                      <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                        {isRTL ? 'الحصة' : 'Period'}
                      </th>
                      <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                        {isRTL ? 'المادة' : 'Subject'}
                      </th>
                      <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                        {isRTL ? 'الوقت' : 'Time'}
                      </th>
                      <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                        {isRTL ? 'الصف' : 'Class'}
                      </th>
                      <th className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                        {isRTL ? 'الحالة' : 'Status'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <AnimatePresence mode="popLayout">
                      {schedule.map((cls, index) => {
                        const isCurrent = cls.status === 'current';
                        const isPast = cls.status === 'past';
                        const canTakeAttendance = !cls.attendance_taken && (isCurrent || isPast);

                        return (
                          <motion.tr
                            key={cls.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ delay: index * 0.05 }}
                            layout
                            className={`transition-colors ${
                              isCurrent
                                ? 'bg-purple-50/80 hover:bg-purple-50'
                                : canTakeAttendance
                                ? 'hover:bg-amber-50/50 cursor-pointer'
                                : isPast
                                ? 'opacity-70 hover:bg-slate-50/50'
                                : 'hover:bg-slate-50/50'
                            }`}
                            onClick={canTakeAttendance ? () => openScanner(cls) : undefined}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm ${
                                  isCurrent
                                    ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30'
                                    : cls.attendance_taken
                                    ? 'bg-green-100 text-green-700'
                                    : isPast
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}>
                                  P{cls.period_number}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className={`font-semibold text-sm ${isPast && !cls.attendance_taken ? 'text-slate-500' : 'text-slate-900'}`} style={{ fontFamily: 'Thmanyah, system-ui, sans-serif' }}>
                                  {cls.subject}
                                </span>
                                {isCurrent && (
                                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase">
                                    {isRTL ? 'الآن' : 'NOW'}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-slate-600 font-mono tabular-nums" dir="ltr">
                                {cls.start_time?.slice(0, 5)} - {cls.end_time?.slice(0, 5)}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-slate-700 font-medium">
                                <span>{isRTL ? 'الصف' : 'Grade'} {cls.grade}-{cls.section}</span>
                                <span className="text-slate-400 mx-1">·</span>
                                <Users className="w-3 h-3 inline-block text-slate-400" />
                                <span className="text-slate-500 ms-1">{cls.total_students}</span>
                              </div>
                            </td>
                            <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                              {cls.attendance_taken ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 border-2 border-green-200 text-green-700 text-xs font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {cls.present_count}/{cls.total_students}
                                </span>
                              ) : canTakeAttendance ? (
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={(e) => { e.stopPropagation(); openScanner(cls); }}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-violet-600 text-white text-xs font-bold shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-shadow"
                                >
                                  <QrCode className="w-3.5 h-3.5" strokeWidth={2.5} />
                                  {isRTL ? 'مسح' : 'Scan'}
                                  <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
                                </motion.button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-slate-400 text-xs font-bold">
                                  <Clock className="w-3.5 h-3.5" />
                                  {isRTL ? 'لاحقاً' : 'Later'}
                                </span>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              ) : (
                <div className="px-6 py-20 text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center">
                      <Calendar className="w-10 h-10 text-slate-400" />
                    </div>
                    <div>
                      <div className="text-slate-500 font-semibold text-lg mb-1">
                        {isRTL ? 'لا توجد حصص اليوم' : 'No classes today'}
                      </div>
                      <div className="text-sm text-slate-400">
                        {isRTL ? 'لا يوجد جدول مسجل لهذا اليوم' : 'No schedule found for today'}
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
