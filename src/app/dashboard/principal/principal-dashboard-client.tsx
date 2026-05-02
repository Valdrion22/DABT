'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import { useQuery } from '@tanstack/react-query';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import {
  Users,
  TrendingUp,
  LogOut,
  AlertTriangle,
  BarChart3,
  Search,
  Flag,
  Calendar,
  Settings,
  Timer,
  Shield,
  MapPin,
  Activity,
  Clock,
  UserX,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  TeacherActivityMonitor,
  ScheduleControlPanel,
  AttendanceIntelligence,
  UnifiedStudentTimeline,
} from '@/features/leadership/components';

interface PrincipalDashboardClientProps {
  userName: string;
  userNameAr: string;
  schoolId: string;
}

export function PrincipalDashboardClient({
  userName,
  userNameAr,
  schoolId,
}: PrincipalDashboardClientProps) {
  const router = useRouter();
  const { language } = useTranslation();
  const [selectedStudentId, setSelectedStudentId] = useState(0);

  // Fetch leadership overview data
  const { data: overview } = useQuery({
    queryKey: ['leadership-overview', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/overview');
      if (!response.ok) throw new Error('Failed to fetch overview');
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  // Fetch live movement data
  const { data: liveMovementData } = useQuery({
    queryKey: ['live-movement', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/live-movement');
      if (!response.ok) throw new Error('Failed to fetch live movement');
      return response.json();
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });
  const liveMovement = liveMovementData?.exits || [];

  const stats = overview || {
    totalStudents: 0,
    activeStudents: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0,
    excusedToday: 0,
    attendanceRate: 0,
    activeExits: 0,
    overdueExits: 0,
    studentsOutside: 0,
    pendingReferrals: 0,
    overdueReferrals: 0,
    incidentsToday: 0,
    urgentAlerts: 0,
    activeHealthCards: 0,
    expiringCards: 0,
    highRiskStudents: 0,
    activeTeachers: 0,
    classesNotMarked: 0,
  };

  const greetingEn = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const greetingAr = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    return 'مساء الخير';
  };

  const quickActions = [
    {
      id: 'live-movement',
      label: language === 'ar' ? 'الحركة المباشرة' : 'Live Movement',
      labelAr: 'الحركة المباشرة',
      icon: Activity,
      color: '#06B6D4',
      bgColor: '#CFFAFE',
      onClick: () => router.push('/dashboard/live-movement'),
      badge: stats.studentsOutside || 0,
    },
    {
      id: 'attendance',
      label: language === 'ar' ? 'نظرة عامة على الحضور' : 'Attendance Overview',
      labelAr: 'نظرة عامة على الحضور',
      icon: Calendar,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/attendance'),
    },
    {
      id: 'referrals',
      label: language === 'ar' ? 'الإحالات الإدارية' : 'Referrals',
      labelAr: 'الإحالات الإدارية',
      icon: Flag,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/dashboard/principal/referrals'),
      badge: stats.pendingReferrals || 0,
    },
    {
      id: 'cards',
      label: language === 'ar' ? 'البطاقات والأذونات' : 'Cards & Permissions',
      labelAr: 'البطاقات والأذونات',
      icon: Shield,
      color: '#8B5CF6',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/principal/cards'),
    },
    {
      id: 'schedule',
      label: language === 'ar' ? 'إدارة الجدول' : 'Schedule Management',
      labelAr: 'إدارة الجدول',
      icon: Settings,
      color: '#10B981',
      bgColor: '#D1FAE5',
      onClick: () => router.push('/dashboard/principal/schedule'),
    },
    {
      id: 'search',
      label: language === 'ar' ? 'البحث عن طالب' : 'Find Student',
      labelAr: 'البحث عن طالب',
      icon: Search,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => router.push('/dashboard/find-student'),
    },
  ];

  const metrics = [
    {
      label: language === 'ar' ? 'الطلاب' : 'Students',
      labelAr: 'الطلاب',
      value: stats.totalStudents,
      icon: Users,
      color: '#7C3AED',
    },
    {
      label: language === 'ar' ? 'نسبة الحضور' : 'Attendance Rate',
      labelAr: 'نسبة الحضور',
      value: `${stats.attendanceRate}%`,
      icon: TrendingUp,
      color: '#10B981',
    },
    {
      label: language === 'ar' ? 'خارج الصف الآن' : 'Outside Now',
      labelAr: 'خارج الصف الآن',
      value: stats.studentsOutside || 0,
      icon: MapPin,
      color: '#F97316',
    },
    {
      label: language === 'ar' ? 'تنبيهات عاجلة' : 'Urgent Alerts',
      labelAr: 'تنبيهات عاجلة',
      value: stats.urgentAlerts || 0,
      icon: AlertTriangle,
      color: '#EF4444',
    },
  ];

  const heroMetrics = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full">
      {metrics.map((metric, index) => (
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

  const mainContent = (
    <div className="w-full space-y-6 max-w-full overflow-hidden">
      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Today's Attendance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push('/dashboard/attendance')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-2">
            {language === 'ar' ? 'الحضور اليوم' : "Today's Attendance"}
          </h3>
          <div className="flex items-baseline gap-2 mb-3">
            <p className="text-3xl font-bold text-slate-900">{stats.presentToday}</p>
            <p className="text-sm text-slate-500">/ {stats.totalStudents}</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-red-600">
              <UserX className="w-3 h-3 inline mr-1" />
              {stats.absentToday} {language === 'ar' ? 'غائب' : 'absent'}
            </span>
            <span className="text-orange-600">
              <Clock className="w-3 h-3 inline mr-1" />
              {stats.lateToday} {language === 'ar' ? 'متأخر' : 'late'}
            </span>
          </div>
        </motion.div>

        {/* Live Movement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push('/dashboard/live-movement')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center">
              <Activity className="w-6 h-6 text-cyan-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-2">
            {language === 'ar' ? 'الحركة المباشرة' : 'Live Movement'}
          </h3>
          <div className="flex items-baseline gap-2 mb-3">
            <p className="text-3xl font-bold text-slate-900">{stats.studentsOutside || 0}</p>
            <p className="text-sm text-slate-500">{language === 'ar' ? 'خارج الصف' : 'outside'}</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-orange-600">
              <Timer className="w-3 h-3 inline mr-1" />
              {stats.overdueExits} {language === 'ar' ? 'متأخر' : 'overdue'}
            </span>
            <span className="text-green-600">
              {stats.activeExits} {language === 'ar' ? 'نشط' : 'active'}
            </span>
          </div>
        </motion.div>

        {/* Referrals & Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push('/dashboard/referrals')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <Flag className="w-6 h-6 text-red-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-2">
            {language === 'ar' ? 'الإحالات والتنبيهات' : 'Referrals & Alerts'}
          </h3>
          <div className="flex items-baseline gap-2 mb-3">
            <p className="text-3xl font-bold text-slate-900">{stats.pendingReferrals}</p>
            <p className="text-sm text-slate-500">{language === 'ar' ? 'قيد الانتظار' : 'pending'}</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-red-600">
              <AlertTriangle className="w-3 h-3 inline mr-1" />
              {stats.urgentAlerts} {language === 'ar' ? 'عاجل' : 'urgent'}
            </span>
            <span className="text-slate-600">
              {stats.incidentsToday} {language === 'ar' ? 'اليوم' : 'today'}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Live Movement Table */}
      {liveMovement.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">
              {language === 'ar' ? 'الطلاب خارج الصف الآن' : 'Students Outside Now'}
            </h2>
            <button
              onClick={() => router.push('/dashboard/live-movement')}
              className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
            >
              {language === 'ar' ? 'عرض الكل' : 'View All'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {liveMovement.slice(0, 5).map((student: any) => {
              const isOverdue = student.overdue_minutes && student.overdue_minutes > 0;
              const overdueColor = student.overdue_level === 'red' ? 'text-red-600' : student.overdue_level === 'orange' ? 'text-orange-600' : 'text-yellow-600';
              
              return (
                <div
                  key={student.exit_id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                  onClick={() => setSelectedStudentId(student.student_id)}
                >
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate hover:text-purple-600">
                      {language === 'ar' ? student.full_name_ar : student.full_name_en}
                    </p>
                    <p className="text-sm text-slate-600">
                      {student.grade}{student.section} • {language === 'ar' ? student.destination_name_ar : student.destination_name_en}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {isOverdue ? (
                      <p className={`text-sm font-semibold ${overdueColor}`}>
                        {language === 'ar' ? 'متأخر' : 'Overdue'} {student.overdue_minutes}m
                      </p>
                    ) : (
                      <p className="text-sm text-slate-600">
                        {student.duration_minutes}m
                      </p>
                    )}
                    {student.has_health_card && (
                      <p className="text-xs text-blue-600 flex items-center gap-1 justify-end">
                        <Shield className="w-3 h-3" />
                        {language === 'ar' ? 'بطاقة صحية' : 'Health Card'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Student Timeline Modal */}
      <UnifiedStudentTimeline
        studentId={selectedStudentId}
        isOpen={!!selectedStudentId}
        onClose={() => setSelectedStudentId(0)}
      />

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 border border-purple-200">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-purple-600" />
            <p className="text-sm font-medium text-purple-900">
              {language === 'ar' ? 'طلاب عالي المخاطر' : 'High Risk'}
            </p>
          </div>
          <p className="text-2xl font-bold text-purple-900">{stats.highRiskStudents}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-medium text-blue-900">
              {language === 'ar' ? 'بطاقات صحية' : 'Health Cards'}
            </p>
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats.activeHealthCards}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-4 border border-orange-200">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-orange-600" />
            <p className="text-sm font-medium text-orange-900">
              {language === 'ar' ? 'بطاقات قاربت على الانتهاء' : 'Expiring Cards'}
            </p>
          </div>
          <p className="text-2xl font-bold text-orange-900">{stats.expiringCards}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-4 border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-green-600" />
            <p className="text-sm font-medium text-green-900">
              {language === 'ar' ? 'معلمون نشطون' : 'Active Teachers'}
            </p>
          </div>
          <p className="text-2xl font-bold text-green-900">{stats.activeTeachers}</p>
        </div>
      </div>

      {/* Schedule Control Panel */}
      <ScheduleControlPanel schoolId={schoolId} />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher Activity Monitor */}
        <TeacherActivityMonitor schoolId={schoolId} />

        {/* Attendance Intelligence */}
        <AttendanceIntelligence schoolId={schoolId} />
      </div>

      {/* Command Center Message */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 mb-1">
              {language === 'ar' ? 'مركز القيادة التنفيذية' : 'Executive Command Center'}
            </h3>
            <p className="text-sm text-slate-600">
              {language === 'ar' 
                ? 'مراقبة شاملة لجميع أنشطة المدرسة في الوقت الفعلي. اتخذ قرارات مستنيرة بناءً على البيانات الحية.'
                : 'Comprehensive real-time monitoring of all school activities. Make informed decisions based on live data.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <UnifiedDashboardShell
      greeting={`${greetingEn()}, ${userName}!`}
      greetingAr={`${greetingAr()}، ${userNameAr}!`}
      subtitle={`${stats.totalStudents} students, ${stats.attendanceRate}% attendance rate`}
      subtitleAr={`${stats.totalStudents} طالب، ${stats.attendanceRate}٪ نسبة الحضور`}
      heroMetrics={heroMetrics}
      quickActions={quickActions}
      onRefresh={async () => {}}
      onSettings={() => router.push('/dashboard/settings')}
    >
      {mainContent}
    </UnifiedDashboardShell>
  );
}
