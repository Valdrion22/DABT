'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  Clock,
  BarChart3,
  ChevronRight,
  Calendar,
  FileText,
  Settings,
  Search,
  BookOpen,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface AbsencesOverviewClientProps {
  schoolId: string;
  userName: string;
  initialStats: any;
  teacherScans: any;
  gradeRates: any;
  firstPeriodAbsences: any;
}

export function AbsencesOverviewClient({ 
  schoolId,
  userName,
  initialStats,
  teacherScans,
  gradeRates,
  firstPeriodAbsences,
}: AbsencesOverviewClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  
  // Debug: Log received data
  console.log('📊 Absences Dashboard Data:', {
    schoolId,
    userName,
    stats: initialStats,
    teacherScans,
    gradeRates,
    firstPeriodAbsences,
  });
  
  const stats = initialStats || {};
  const scans = teacherScans || {};
  const firstPeriod = firstPeriodAbsences || [];
  
  // Calculate urgent items
  const urgentCorrections = (stats.pendingReview || 0);
  const studentsNearLateLimit = Math.floor((stats.lateToday || 0) * 0.8);
  
  // Hero Metrics
  const heroMetrics = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full">
      {[
        {
          label: t.absences.absentToday,
          value: stats.absentToday || 0,
          icon: AlertTriangle,
          color: '#ef4444',
        },
        {
          label: t.absences.lateToday,
          value: stats.lateToday || 0,
          icon: Clock,
          color: '#f59e0b',
        },
        {
          label: t.absences.firstPeriodAbsent,
          value: firstPeriod.length || 0,
          icon: Calendar,
          color: '#8b5cf6',
        },
        {
          label: t.absences.needsReview,
          value: urgentCorrections,
          icon: FileText,
          color: '#06b6d4',
        },
      ].map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 * index }}
          className="p-3 md:p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <metric.icon className="w-4 h-4 md:w-5 md:h-5 text-white" strokeWidth={2} />
          </div>
          <p className="text-2xl md:text-3xl font-bold text-white mb-1 truncate">{metric.value}</p>
          <p className="text-xs md:text-sm text-purple-200 truncate">{metric.label}</p>
        </motion.div>
      ))}
    </div>
  );
  
  // Quick Actions
  const quickActions = [
    {
      id: 'daily',
      label: t.absences.dailyAbsences,
      labelAr: t.absences.dailyAbsences,
      icon: Calendar,
      color: '#7c3aed',
      bgColor: '#f3e8ff',
      onClick: () => router.push('/dashboard/absences/daily'),
      badge: stats.absentToday || 0,
      subLabel: t.absences.manageTodayAbsences,
      subLabelAr: t.absences.manageTodayAbsences,
    },
    {
      id: 'first-period',
      label: t.absences.firstPeriodLate,
      labelAr: t.absences.firstPeriodLate,
      icon: Clock,
      color: '#f59e0b',
      bgColor: '#fef3c7',
      onClick: () => router.push('/dashboard/absences/first-period'),
      badge: firstPeriod.length || 0,
      subLabel: t.absences.reviewFirstPeriod,
      subLabelAr: t.absences.reviewFirstPeriod,
    },
    {
      id: 'students',
      label: t.absences.studentSearch,
      labelAr: t.absences.studentSearch,
      icon: Search,
      color: '#3b82f6',
      bgColor: '#dbeafe',
      onClick: () => router.push('/dashboard/absences/students'),
      subLabel: t.absences.searchStudentRecord,
      subLabelAr: t.absences.searchStudentRecord,
    },
    {
      id: 'classes',
      label: t.absences.classView,
      labelAr: t.absences.classView,
      icon: BookOpen,
      color: '#10b981',
      bgColor: '#d1fae5',
      onClick: () => router.push('/dashboard/absences/classes'),
      subLabel: t.absences.reviewByClass,
      subLabelAr: t.absences.reviewByClass,
    },
    {
      id: 'audit',
      label: t.absences.auditLog,
      labelAr: t.absences.auditLog,
      icon: FileText,
      color: '#64748b',
      bgColor: '#f1f5f9',
      onClick: () => router.push('/dashboard/absences/audit'),
      subLabel: t.absences.trackAllEdits,
      subLabelAr: t.absences.trackAllEdits,
    },
    {
      id: 'policy',
      label: t.absences.absencePolicy,
      labelAr: t.absences.absencePolicy,
      icon: Settings,
      color: '#ec4899',
      bgColor: '#fce7f3',
      onClick: () => router.push('/dashboard/absences/policy'),
      subLabel: t.absences.viewRules,
      subLabelAr: t.absences.viewRules,
    },
  ];
  
  // Main Content
  const mainContent = (
    <div className="w-full space-y-8 max-w-full overflow-hidden">
      {/* Urgent Attention Section */}
      {(urgentCorrections > 0 || studentsNearLateLimit > 0) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-gradient-to-br from-rose-500 via-rose-600 to-pink-600 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden"
        >
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 shadow-lg">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h2 className="text-3xl font-extrabold mb-3">
                {t.absences.urgentAttention}
              </h2>
              <div className="space-y-2 mb-6">
                {urgentCorrections > 0 && (
                  <p className="text-white/95 font-medium text-lg">
                    • {urgentCorrections} {t.absences.studentsNeedReview}
                  </p>
                )}
                {studentsNearLateLimit > 0 && (
                  <p className="text-white/95 font-medium text-lg">
                    • {studentsNearLateLimit} {t.absences.studentsNearLateLimit}
                  </p>
                )}
              </div>
              <button 
                onClick={() => router.push('/dashboard/absences/daily')}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border-2 border-white/30 rounded-2xl px-8 py-4 font-bold text-lg transition-all flex items-center gap-3 group"
              >
                {t.absences.reviewNow}
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Today's Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher Scan Status */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] p-8 transition-all duration-500"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/30">
              <UserCheck className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {t.absences.teacherScanStatus}
              </h2>
              <p className="text-sm text-slate-500 font-semibold">
                {scans.sessions?.length || 0} {language === 'ar' ? 'معلم سجل' : 'teachers scanned'}
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            {scans.sessions?.slice(0, 5).map((session: any, index: number) => (
              <motion.div 
                key={session.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-[12px] hover:bg-emerald-50 transition-all border border-slate-100 hover:border-emerald-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[10px] bg-white border border-slate-200 flex items-center justify-center">
                    <UserCheck className="w-5 h-5 text-emerald-600" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 tracking-tight">
                      {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                    </p>
                    <p className="text-sm text-slate-500 font-semibold">
                      Grade {session.classes?.grade} - {session.classes?.section} • {session.unique_students} students
                    </p>
                  </div>
                </div>
                <CheckCircle2 className="w-6 h-6 text-emerald-500" strokeWidth={2.5} />
              </motion.div>
            ))}
            {(!scans.sessions || scans.sessions.length === 0) && (
              <div className="text-center py-12 bg-slate-50 rounded-[12px]">
                <div className="w-16 h-16 rounded-[14px] bg-slate-200 flex items-center justify-center mx-auto mb-4">
                  <UserCheck className="w-8 h-8 text-slate-400" strokeWidth={2} />
                </div>
                <p className="text-slate-500 font-semibold">{t.absences.noScansToday}</p>
              </div>
            )}
          </div>
          
          {scans.missingCount > 0 && (
            <button 
              onClick={() => router.push('/dashboard/absences/classes')}
              className="w-full mt-4 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-[12px] p-4 font-bold transition-all flex items-center justify-between border border-rose-200 hover:border-rose-300"
            >
              <span>{scans.missingCount} {t.absences.classesWithoutAttendance}</span>
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
          )}
        </motion.div>
        
        {/* Grade Attendance Rates */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] p-8 transition-all duration-500"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg shadow-purple-500/30">
              <BarChart3 className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {t.absences.attendanceByGrade}
              </h2>
              <p className="text-sm text-slate-500 font-semibold">
                {language === 'ar' ? 'نظرة عامة على جميع الصفوف' : 'Overview of all grades'}
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            {gradeRates?.slice(0, 5).map((grade: any, index: number) => (
              <motion.div 
                key={grade.grade}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-md shadow-purple-500/20">
                      <span className="text-white font-bold text-sm tabular-nums">{grade.grade}</span>
                    </div>
                    <span className="font-bold text-slate-900 tracking-tight">
                      {language === 'ar' ? `الصف ${grade.grade}` : `Grade ${grade.grade}`}
                    </span>
                  </div>
                  <span className="text-sm text-slate-600 font-bold px-3 py-1 bg-slate-100 rounded-[8px] tabular-nums">
                    {grade.present}/{grade.total}
                  </span>
                </div>
                <div className="relative w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${grade.rate}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.1, ease: "easeOut" }}
                    className={`h-3 rounded-full ${
                      grade.rate >= 90 ? 'bg-gradient-to-r from-emerald-500 to-green-600' :
                      grade.rate >= 75 ? 'bg-gradient-to-r from-amber-500 to-orange-600' :
                      'bg-gradient-to-r from-rose-500 to-red-600'
                    }`}
                  />
                </div>
              </motion.div>
            ))}
            {(!gradeRates || gradeRates.length === 0) && (
              <div className="text-center py-12 bg-slate-50 rounded-[12px]">
                <div className="w-16 h-16 rounded-[14px] bg-slate-200 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-slate-400" strokeWidth={2} />
                </div>
                <p className="text-slate-500 font-semibold">{t.absences.noDataAvailable}</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
  
  return (
    <UnifiedDashboardShell
      greeting={`${language === 'ar' ? 'مساء الخير' : 'Good afternoon'}, ${userName}!`}
      greetingAr={`مساء الخير، ${userName}!`}
      subtitle={`${stats.totalStudents || 0} ${language === 'ar' ? 'طالب' : 'students'}`}
      subtitleAr={`${stats.totalStudents || 0} طالب`}
      heroMetrics={heroMetrics}
      quickActions={quickActions}
      onRefresh={async () => {
        router.refresh();
      }}
    >
      {mainContent}
    </UnifiedDashboardShell>
  );
}
