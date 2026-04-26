'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import {
  Users,
  TrendingUp,
  LogOut,
  AlertTriangle,
  BarChart3,
  FileText,
  Search,
  Flag,
  Calendar,
  Settings,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';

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
  const { t, language } = useTranslation();

  // Mock stats (replace with real queries later)
  const stats = {
    totalStudents: 0,
    attendanceRate: 0,
    activeExits: 0,
    incidentsToday: 0,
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
      id: 'analytics',
      label: language === 'ar' ? 'التحليلات' : 'Analytics',
      labelAr: 'التحليلات',
      icon: BarChart3,
      color: '#06B6D4',
      bgColor: '#CFFAFE',
      onClick: () => router.push('/dashboard/principal/analytics'),
    },
    {
      id: 'reports',
      label: language === 'ar' ? 'التقارير' : 'Reports',
      labelAr: 'التقارير',
      icon: FileText,
      color: '#8B5CF6',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/principal/reports'),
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
    {
      id: 'attendance',
      label: language === 'ar' ? 'الحضور' : 'Attendance',
      labelAr: 'الحضور',
      icon: Calendar,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/principal/attendance'),
    },
    {
      id: 'behavior',
      label: language === 'ar' ? 'السلوك' : 'Behavior',
      labelAr: 'السلوك',
      icon: Flag,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/dashboard/principal/behavior'),
    },
    {
      id: 'exits',
      label: language === 'ar' ? 'الخروج' : 'Exits',
      labelAr: 'الخروج',
      icon: LogOut,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/dashboard/exits'),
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
      label: language === 'ar' ? 'الخروج النشط' : 'Active Exits',
      labelAr: 'الخروج النشط',
      value: stats.activeExits,
      icon: LogOut,
      color: '#F97316',
    },
    {
      label: language === 'ar' ? 'الحوادث اليوم' : 'Incidents Today',
      labelAr: 'الحوادث اليوم',
      value: stats.incidentsToday,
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
    <div className="w-full space-y-8 max-w-full overflow-hidden">
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-4 md:p-6 border border-purple-100 w-full overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 mb-1">
              {language === 'ar' ? 'لوحة تحكم المدير' : 'Principal Dashboard'}
            </h3>
            <p className="text-sm text-slate-600">
              {language === 'ar' 
                ? 'مراقبة جميع أنشطة المدرسة والتحليلات والتقارير'
                : 'Monitor all school activities, analytics, and reports'}
            </p>
          </div>
        </div>
      </div>

      <section className="bg-white rounded-[22px] shadow-sm p-4 md:p-6 w-full overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-700">
            {language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
          </h2>
          <Bell className="w-5 h-5 text-slate-400" />
        </div>
        <div className="text-center py-8 text-slate-400">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <p>{language === 'ar' ? 'لا يوجد نشاط حديث' : 'No recent activity'}</p>
        </div>
      </section>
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
