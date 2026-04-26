'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import {
  Users,
  Search,
  FileText,
  Printer,
  QrCode,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface StudentAffairsDashboardProps {
  userName?: string;
  userNameAr?: string;
  schoolId?: string;
}

export function StudentAffairsDashboard({
  userName = 'User',
  userNameAr = 'المستخدم',
  schoolId = '',
}: StudentAffairsDashboardProps) {
  const router = useRouter();
  const { t, language } = useTranslation();

  const stats = {
    totalStudents: 0,
    qrPrintedToday: 0,
    pendingRequests: 0,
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
      id: 'print-all',
      label: language === 'ar' ? 'طباعة جميع رموز QR' : 'Print All QR Codes',
      labelAr: 'طباعة جميع رموز QR',
      icon: Printer,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/student-affairs/print-all'),
    },
    {
      id: 'print-student',
      label: language === 'ar' ? 'طباعة رمز QR لطالب' : 'Print Student QR',
      labelAr: 'طباعة رمز QR لطالب',
      icon: QrCode,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => router.push('/dashboard/student-affairs/print-student'),
    },
    {
      id: 'search',
      label: language === 'ar' ? 'البحث عن طالب' : 'Find Student',
      labelAr: 'البحث عن طالب',
      icon: Search,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/find-student'),
    },
    {
      id: 'students',
      label: language === 'ar' ? 'الطلاب' : 'Students',
      labelAr: 'الطلاب',
      icon: Users,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/dashboard/students'),
    },
    {
      id: 'reports',
      label: language === 'ar' ? 'التقارير' : 'Reports',
      labelAr: 'التقارير',
      icon: FileText,
      color: '#8B5CF6',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/student-affairs/reports'),
    },
  ];

  const metrics = [
    {
      label: language === 'ar' ? 'إجمالي الطلاب' : 'Total Students',
      labelAr: 'إجمالي الطلاب',
      value: stats.totalStudents,
      icon: Users,
      color: '#7C3AED',
    },
    {
      label: language === 'ar' ? 'طُبع اليوم' : 'Printed Today',
      labelAr: 'طُبع اليوم',
      value: stats.qrPrintedToday,
      icon: Printer,
      color: '#10B981',
    },
    {
      label: language === 'ar' ? 'الطلبات المعلقة' : 'Pending Requests',
      labelAr: 'الطلبات المعلقة',
      value: stats.pendingRequests,
      icon: QrCode,
      color: '#F97316',
    },
  ];

  const heroMetrics = (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 w-full">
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
            <QrCode className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 mb-1">
              {language === 'ar' ? 'شؤون الطلاب' : 'Student Affairs'}
            </h3>
            <p className="text-sm text-slate-600">
              {language === 'ar' 
                ? 'طباعة رموز QR وإدارة بيانات الطلاب'
                : 'Print QR codes and manage student data'}
            </p>
          </div>
        </div>
      </div>

      <section className="bg-white rounded-[22px] shadow-sm p-4 md:p-6 w-full overflow-hidden">
        <h2 className="text-lg font-bold text-slate-700 mb-4">
          {language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.slice(0, 4).map((action) => (
            <button
              key={action.id}
              onClick={action.onClick}
              className="p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: action.bgColor }}
                >
                  <action.icon className="w-5 h-5" style={{ color: action.color }} />
                </div>
                <span className="font-semibold text-slate-700">{action.label}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-[22px] shadow-sm p-4 md:p-6 w-full overflow-hidden">
        <h2 className="text-lg font-bold text-slate-700 mb-4">
          {language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
        </h2>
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
      subtitle={`${stats.totalStudents} students registered`}
      subtitleAr={`${stats.totalStudents} طالب مسجل`}
      heroMetrics={heroMetrics}
      quickActions={quickActions}
      onRefresh={async () => {}}
      onSettings={() => router.push('/dashboard/settings')}
    >
      {mainContent}
    </UnifiedDashboardShell>
  );
}
