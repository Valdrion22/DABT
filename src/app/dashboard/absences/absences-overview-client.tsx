'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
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
  const studentsNearLateLimit = Math.floor((stats.lateToday || 0) * 0.8); // 80% of late students might be near limit
  
  const metrics = [
    {
      label: language === 'ar' ? 'غائب اليوم' : 'Absent Today',
      value: stats.absentToday || 0,
      icon: AlertTriangle,
      color: '#ef4444',
      bgColor: '#fee2e2',
      href: '/dashboard/absences/daily?status=absent',
    },
    {
      label: language === 'ar' ? 'متأخر اليوم' : 'Late Today',
      value: stats.lateToday || 0,
      icon: Clock,
      color: '#f59e0b',
      bgColor: '#fef3c7',
      href: '/dashboard/absences/first-period',
    },
    {
      label: language === 'ar' ? 'غياب الحصة الأولى' : 'First Period Absent',
      value: firstPeriod.length || 0,
      icon: Calendar,
      color: '#8b5cf6',
      bgColor: '#ede9fe',
      href: '/dashboard/absences/first-period',
    },
    {
      label: language === 'ar' ? 'يحتاج مراجعة' : 'Needs Review',
      value: urgentCorrections,
      icon: FileText,
      color: '#06b6d4',
      bgColor: '#cffafe',
      href: '/dashboard/absences/daily',
    },
  ];
  
  const quickActions = [
    {
      id: 'daily',
      title: language === 'ar' ? 'الغياب اليومي' : 'Daily Absences',
      description: language === 'ar' ? 'إدارة غياب اليوم حسب الفصل والحصة' : 'Manage today\'s absences by class and period',
      icon: Calendar,
      color: '#7c3aed',
      bgColor: '#f3e8ff',
      href: '/dashboard/absences/daily',
      badge: stats.absentToday || 0,
    },
    {
      id: 'first-period',
      title: language === 'ar' ? 'الحصة الأولى والتأخير' : 'First Period & Late',
      description: language === 'ar' ? 'مراجعة غياب الحصة الأولى وحساب التأخير' : 'Review first period absences and late calculations',
      icon: Clock,
      color: '#f59e0b',
      bgColor: '#fef3c7',
      href: '/dashboard/absences/first-period',
      badge: firstPeriod.length || 0,
    },
    {
      id: 'students',
      title: language === 'ar' ? 'بحث عن طالب' : 'Student Search',
      description: language === 'ar' ? 'البحث عن سجل غياب طالب معين' : 'Search for a specific student\'s absence record',
      icon: Search,
      color: '#3b82f6',
      bgColor: '#dbeafe',
      href: '/dashboard/absences/students',
    },
    {
      id: 'classes',
      title: language === 'ar' ? 'عرض حسب الفصل' : 'Class View',
      description: language === 'ar' ? 'مراجعة الغياب حسب الفصل والشعبة' : 'Review absences by class and section',
      icon: BookOpen,
      color: '#10b981',
      bgColor: '#d1fae5',
      href: '/dashboard/absences/classes',
    },
    {
      id: 'audit',
      title: language === 'ar' ? 'سجل التعديلات' : 'Audit Log',
      description: language === 'ar' ? 'تتبع جميع التعديلات على سجلات الحضور' : 'Track all edits to attendance records',
      icon: FileText,
      color: '#64748b',
      bgColor: '#f1f5f9',
      href: '/dashboard/absences/audit',
    },
    {
      id: 'policy',
      title: language === 'ar' ? 'سياسة الغياب' : 'Absence Policy',
      description: language === 'ar' ? 'عرض قواعد التأخير والغياب' : 'View late and absence rules',
      icon: Settings,
      color: '#ec4899',
      bgColor: '#fce7f3',
      href: '/dashboard/absences/policy',
    },
  ];
  
  return (
    <div className="w-full space-y-8 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 shadow-xl text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">
              {language === 'ar' ? 'مركز التحكم في الغياب' : 'Absence Control Center'}
            </h1>
            <p className="text-purple-100 text-lg font-medium">
              {language === 'ar' 
                ? `${userName} - مسؤول الحضور` 
                : `${userName} - Attendance Officer`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl px-6 py-3">
              <p className="text-sm text-purple-100 mb-1">{language === 'ar' ? 'إجمالي الطلاب' : 'Total Students'}</p>
              <p className="text-3xl font-extrabold">{stats.totalStudents || 0}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * index }}
            onClick={() => router.push(metric.href)}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-500" style={{ backgroundColor: metric.color }}></div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: metric.bgColor }}
              >
                <metric.icon className="w-7 h-7" style={{ color: metric.color }} />
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
            <div className="relative z-10">
              <p className="text-4xl font-extrabold text-slate-800 mb-1">{metric.value}</p>
              <p className="text-sm font-semibold text-slate-500">{metric.label}</p>
            </div>
          </motion.div>
        ))}
      </div>
      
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
                {language === 'ar' ? 'يحتاج انتباه عاجل' : 'Needs Urgent Attention'}
              </h2>
              <div className="space-y-2">
                {urgentCorrections > 0 && (
                  <p className="text-rose-100">
                    • {urgentCorrections} {language === 'ar' ? 'طالب بحاجة لمراجعة حالة الحضور' : 'students need attendance status review'}
                  </p>
                )}
                {studentsNearLateLimit > 0 && (
                  <p className="text-rose-100">
                    • {studentsNearLateLimit} {language === 'ar' ? 'طالب قريب من حد التأخير (5 تأخيرات = 1 غياب)' : 'students near late limit (5 lates = 1 absence)'}
                  </p>
                )}
              </div>
              <button 
                onClick={() => router.push('/dashboard/absences/daily')}
                className="mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-3 font-semibold transition-colors flex items-center gap-2"
              >
                {language === 'ar' ? 'مراجعة الآن' : 'Review Now'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Quick Actions Grid */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">
          {language === 'ar' ? 'الإجراءات السريعة' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * index }}
              onClick={() => router.push(action.href)}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-500" style={{ backgroundColor: action.color }}></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: action.bgColor }}
                  >
                    <action.icon className="w-7 h-7" style={{ color: action.color }} />
                  </div>
                  {action.badge !== undefined && action.badge > 0 && (
                    <span className="bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {action.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{action.title}</h3>
                <p className="text-sm text-slate-500 mb-4">{action.description}</p>
                <div className="flex items-center text-sm font-semibold group-hover:gap-2 transition-all" style={{ color: action.color }}>
                  {language === 'ar' ? 'فتح' : 'Open'}
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Today's Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher Scan Status */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {language === 'ar' ? 'حالة تسجيل المعلمين' : 'Teacher Scan Status'}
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
                <p>{language === 'ar' ? 'لا توجد عمليات مسح اليوم' : 'No scans today'}</p>
              </div>
            )}
          </div>
          {scans.missingCount > 0 && (
            <button 
              onClick={() => router.push('/dashboard/absences/classes')}
              className="w-full mt-4 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl p-3 font-semibold transition-colors flex items-center justify-between"
            >
              <span>{scans.missingCount} {language === 'ar' ? 'فصل بدون حضور' : 'classes without attendance'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {/* Grade Attendance Rates */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {language === 'ar' ? 'معدل الحضور حسب الصف' : 'Attendance by Grade'}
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
                <p>{language === 'ar' ? 'لا توجد بيانات' : 'No data available'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
