'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Edit3,
  FileText,
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  History,
  BarChart3,
  Shield
} from 'lucide-react';

interface AttendanceOfficerClientProps {
  initialStats: any;
  todaySummary: any[];
  recentAudits: any[];
  highAbsenceStudents: any[];
  latePolicy: any;
  schoolId: number;
  userName: string;
}

export function AttendanceOfficerClient({
  initialStats,
  todaySummary,
  recentAudits,
  highAbsenceStudents,
  latePolicy,
  schoolId,
  userName,
}: AttendanceOfficerClientProps) {
  const { isRTL } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'absent' | 'late' | 'excused'>('all');

  const stats = initialStats;
  const attendanceRate = stats.totalStudents > 0 
    ? Math.round((stats.presentToday / stats.totalStudents) * 100) 
    : 0;

  // Filter today's summary
  const filteredSummary = useMemo(() => {
    if (selectedFilter === 'all') return todaySummary;
    return todaySummary.filter((s: any) => {
      if (selectedFilter === 'absent') return s.computed_status === 'absent';
      if (selectedFilter === 'late') return s.computed_status === 'late';
      if (selectedFilter === 'excused') return s.computed_status === 'excused_absent';
      return true;
    });
  }, [todaySummary, selectedFilter]);

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 shadow-2xl shadow-blue-500/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-400/20 rounded-full blur-3xl animate-pulse" />
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                    {isRTL ? 'مسؤول الغياب' : 'Absence Officer'}
                  </p>
                  <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                    {isRTL ? 'إدارة الحضور والغياب' : 'Attendance Management'}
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
              {isRTL ? 'مراجعة وتدقيق سجلات الحضور والغياب، متابعة الطلاب المتغيبين، وإدارة سياسات التأخير.' : 'Review and audit attendance records, track absent students, and manage late policies.'}
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'حاضر' : 'Present'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.presentToday}</div>
                <div className="text-white/60 text-xs mt-1">{attendanceRate}% {isRTL ? 'معدل' : 'rate'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <UserX className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'غائب' : 'Absent'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.absentToday}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'اليوم' : 'Today'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'متأخر' : 'Late'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.lateToday}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'طالب' : 'students'}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'يحتاج مراجعة' : 'Needs Review'}</div>
                </div>
                <div className="text-white text-3xl font-bold">{stats.pendingReview}</div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'سجل' : 'records'}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions - Placeholders for future features */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="group relative overflow-hidden bg-white border-2 border-slate-200 rounded-[24px] p-6 shadow-sm opacity-50 cursor-not-allowed"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Edit3 className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'مراجعة السجلات' : 'Review Records'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'قريباً' : 'Coming soon'}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="group relative overflow-hidden bg-white border-2 border-slate-200 rounded-[24px] p-6 shadow-sm opacity-50 cursor-not-allowed"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                <FileText className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'الملخص اليومي' : 'Daily Summaries'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'قريباً' : 'Coming soon'}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="group relative overflow-hidden bg-white border-2 border-slate-200 rounded-[24px] p-6 shadow-sm opacity-50 cursor-not-allowed"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                <Phone className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'تواصل مع أولياء الأمور' : 'Contact Parents'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'قريباً' : 'Coming soon'}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="group relative overflow-hidden bg-white border-2 border-slate-200 rounded-[24px] p-6 shadow-sm opacity-50 cursor-not-allowed"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                <Clock className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'تحويلات التأخير' : 'Late Conversions'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'قريباً' : 'Coming soon'}</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm sticky top-24"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Calendar className="w-6 h-6 text-white" />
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
                      className="text-blue-600"
                      cx="96"
                      cy="96"
                      fill="transparent"
                      r="84"
                      stroke="currentColor"
                      strokeDasharray="528"
                      initial={{ strokeDashoffset: 528 }}
                      animate={{ strokeDashoffset: 528 - (528 * attendanceRate) / 100 }}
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
                      {attendanceRate}%
                    </motion.div>
                    <div className="text-sm text-slate-500 font-semibold mt-1">{isRTL ? 'معدل الحضور' : 'attendance rate'}</div>
                  </div>
                </div>
              </div>

              {/* Status Cards */}
              <div className="space-y-3">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-green-50 border-2 border-green-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-green-900">{isRTL ? 'حاضرون' : 'Present'}</div>
                      <div className="text-xs text-green-600">{isRTL ? 'طلاب حاضرون اليوم' : 'Students present today'}</div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-green-600">{stats.presentToday}</div>
                </motion.div>

                {stats.absentToday > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-red-50 border-2 border-red-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-red-900">{isRTL ? 'غائبون' : 'Absent'}</div>
                        <div className="text-xs text-red-600">{isRTL ? 'يحتاج متابعة' : 'Needs follow-up'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-red-600">{stats.absentToday}</div>
                  </motion.div>
                )}

                {stats.lateToday > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-amber-50 border-2 border-amber-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-amber-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-amber-900">{isRTL ? 'متأخرون' : 'Late'}</div>
                        <div className="text-xs text-amber-600">{isRTL ? 'تأخير اليوم' : 'Late today'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-amber-600">{stats.lateToday}</div>
                  </motion.div>
                )}

                {latePolicy && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 }}
                    className="p-4 rounded-2xl bg-blue-50 border-2 border-blue-200"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <div className="text-xs font-bold text-blue-900 uppercase">{isRTL ? 'سياسة التأخير' : 'Late Policy'}</div>
                    </div>
                    <div className="text-sm text-blue-700">
                      {latePolicy.late_count_threshold} {isRTL ? 'تأخيرات = غياب واحد' : 'lates = 1 absence'}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Main Content - Today's Attendance */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{isRTL ? 'حضور اليوم' : "Today's Attendance"}</h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex gap-2 flex-wrap">
                {[
                  { key: 'all', label: isRTL ? 'الكل' : 'All', count: todaySummary.length },
                  { key: 'absent', label: isRTL ? 'غائب' : 'Absent', count: stats.absentToday },
                  { key: 'late', label: isRTL ? 'متأخر' : 'Late', count: stats.lateToday },
                  { key: 'excused', label: isRTL ? 'معذور' : 'Excused', count: stats.excusedToday },
                ].map((filter) => (
                  <button
                    key={filter.key}
                    onClick={() => setSelectedFilter(filter.key as any)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                      selectedFilter === filter.key
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {filter.label} ({filter.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {filteredSummary.length === 0 ? (
                <div className="text-center py-20">
                  <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-semibold">{isRTL ? 'لا توجد سجلات' : 'No records found'}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSummary.slice(0, 10).map((record: any, index: number) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                      onClick={() => (window.location.href = `/dashboard/attendance-officer/student/${record.student_id}`)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
                          record.computed_status === 'present' ? 'bg-green-100 text-green-700' :
                          record.computed_status === 'absent' ? 'bg-red-100 text-red-700' :
                          record.computed_status === 'late' ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {record.computed_status === 'present' ? <CheckCircle2 className="w-6 h-6" /> :
                           record.computed_status === 'absent' ? <XCircle className="w-6 h-6" /> :
                           record.computed_status === 'late' ? <Clock className="w-6 h-6" /> :
                           <AlertTriangle className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-slate-900">Student #{record.student_id}</div>
                          <div className="text-xs text-slate-500">
                            {record.present_periods}/{record.total_periods} {isRTL ? 'حصص حاضر' : 'periods present'}
                          </div>
                        </div>
                      </div>
                      <div className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        record.computed_status === 'present' ? 'bg-green-50 text-green-700' :
                        record.computed_status === 'absent' ? 'bg-red-50 text-red-700' :
                        record.computed_status === 'late' ? 'bg-amber-50 text-amber-700' :
                        'bg-blue-50 text-blue-700'
                      }`}>
                        {record.computed_status === 'present' ? (isRTL ? 'حاضر' : 'Present') :
                         record.computed_status === 'absent' ? (isRTL ? 'غائب' : 'Absent') :
                         record.computed_status === 'late' ? (isRTL ? 'متأخر' : 'Late') :
                         (isRTL ? 'معذور' : 'Excused')}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
