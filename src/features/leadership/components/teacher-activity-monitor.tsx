'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { Users, CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface TeacherActivityMonitorProps {
  schoolId: string;
}

export function TeacherActivityMonitor({ schoolId }: TeacherActivityMonitorProps) {
  const { t, language } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-activity', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/teacher-activity');
      if (!response.ok) throw new Error('Failed to fetch teacher activity');
      return response.json();
    },
    refetchInterval: 2 * 60 * 1000, // 2 min
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const teachers = data?.teachers || [];
  const stats = data?.stats || {
    totalTeachers: 0,
    activeToday: 0,
    completedAttendance: 0,
    pendingAttendance: 0,
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          {language === 'ar' ? 'مراقبة نشاط المعلمين' : 'Teacher Activity Monitor'}
        </h2>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <TrendingUp className="w-4 h-4" />
          <span>
            {stats.activeToday}/{stats.totalTeachers} {language === 'ar' ? 'نشط' : 'active'}
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-green-50 rounded-xl p-3 border border-green-100">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <p className="text-xs font-medium text-green-900">
              {language === 'ar' ? 'مكتمل' : 'Completed'}
            </p>
          </div>
          <p className="text-2xl font-bold text-green-900">{stats.completedAttendance}</p>
        </div>

        <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-orange-600" />
            <p className="text-xs font-medium text-orange-900">
              {language === 'ar' ? 'قيد الانتظار' : 'Pending'}
            </p>
          </div>
          <p className="text-2xl font-bold text-orange-900">{stats.pendingAttendance}</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-blue-600" />
            <p className="text-xs font-medium text-blue-900">
              {language === 'ar' ? 'نشط اليوم' : 'Active Today'}
            </p>
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats.activeToday}</p>
        </div>
      </div>

      {/* Teacher List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {teachers.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>{language === 'ar' ? 'لا يوجد نشاط اليوم' : 'No activity today'}</p>
          </div>
        ) : (
          teachers.map((teacher: any, index: number) => {
            const statusColor =
              teacher.status === 'completed'
                ? 'bg-green-100 text-green-700'
                : teacher.status === 'in_progress'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-slate-100 text-slate-600';

            const statusIcon =
              teacher.status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : teacher.status === 'in_progress' ? (
                <Clock className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              );

            return (
              <motion.div
                key={teacher.teacher_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {language === 'ar' ? teacher.teacher_name_ar : teacher.teacher_name_en}
                  </p>
                  <p className="text-sm text-slate-600">
                    {teacher.classes_count} {language === 'ar' ? 'صف' : 'classes'} •{' '}
                    {teacher.scans_today} {language === 'ar' ? 'مسح' : 'scans'}
                  </p>
                </div>
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                  {statusIcon}
                  <span>
                    {teacher.status === 'completed'
                      ? language === 'ar'
                        ? 'مكتمل'
                        : 'Done'
                      : teacher.status === 'in_progress'
                      ? language === 'ar'
                        ? 'جاري'
                        : 'Active'
                      : language === 'ar'
                      ? 'لم يبدأ'
                      : 'Not Started'}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
