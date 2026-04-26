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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-rose-500 to-pink-600 rounded-3xl p-6 shadow-lg text-white"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">
                {t.absences.urgentAttention}
              </h2>
              <div className="space-y-2">
                {urgentCorrections > 0 && (
                  <p className="text-rose-100">
                    • {urgentCorrections} {t.absences.studentsNeedReview}
                  </p>
                )}
                {studentsNearLateLimit > 0 && (
                  <p className="text-rose-100">
                    • {studentsNearLateLimit} {t.absences.studentsNearLateLimit}
                  </p>
                )}
              </div>
              <button 
                onClick={() => router.push('/dashboard/absences/daily')}
                className="mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-3 font-semibold transition-colors flex items-center gap-2"
              >
                {t.absences.reviewNow}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Today's Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher Scan Status */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {t.absences.teacherScanStatus}
            </h2>
            <UserCheck className="w-6 h-6 text-slate-400" />
          </div>
          <div className="space-y-3">
            {scans.sessions?.slice(0, 5).map((session: any) => (
              <div key={session.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                <div>
                  <p className="font-bold text-slate-800">
                    {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                  </p>
                  <p className="text-sm text-slate-500">
                    Grade {session.classes?.grade} - {session.classes?.section} • {session.unique_students} students
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
            ))}
            {(!scans.sessions || scans.sessions.length === 0) && (
              <div className="text-center py-8 text-slate-400">
                <UserCheck className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p>{t.absences.noScansToday}</p>
              </div>
            )}
          </div>
          {scans.missingCount > 0 && (
            <button 
              onClick={() => router.push('/dashboard/absences/classes')}
              className="w-full mt-4 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl p-3 font-semibold transition-colors flex items-center justify-between"
            >
              <span>{scans.missingCount} {t.absences.classesWithoutAttendance}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {/* Grade Attendance Rates */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {t.absences.attendanceByGrade}
            </h2>
            <BarChart3 className="w-6 h-6 text-slate-400" />
          </div>
          <div className="space-y-4">
            {gradeRates?.slice(0, 5).map((grade: any) => (
              <div key={grade.grade}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-700">
                    {language === 'ar' ? `الصف ${grade.grade}` : `Grade ${grade.grade}`}
                  </span>
                  <span className="text-sm text-slate-500">
                    {grade.present}/{grade.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all ${
                      grade.rate >= 90 ? 'bg-emerald-500' :
                      grade.rate >= 75 ? 'bg-amber-500' :
                      'bg-rose-500'
                    }`}
                    style={{ width: `${grade.rate}%` }}
                  ></div>
                </div>
              </div>
            ))}
            {(!gradeRates || gradeRates.length === 0) && (
              <div className="text-center py-8 text-slate-400">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p>{t.absences.noDataAvailable}</p>
              </div>
            )}
          </div>
        </div>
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
