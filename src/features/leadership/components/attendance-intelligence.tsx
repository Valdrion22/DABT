'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { TrendingDown, TrendingUp, AlertTriangle, Users, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface AttendanceIntelligenceProps {
  schoolId: string;
}

export function AttendanceIntelligence({ schoolId }: AttendanceIntelligenceProps) {
  const { t, language } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['attendance-intelligence', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/attendance/intelligence');
      if (!response.ok) throw new Error('Failed to fetch attendance intelligence');
      return response.json();
    },
    refetchInterval: 5 * 60 * 1000, // 5 min
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const classes = data?.classes || [];
  const lateStudents = data?.lateStudents || [];
  const stats = data?.stats || {
    totalClasses: 0,
    highAbsenceClasses: 0,
    studentsCloseToThreshold: 0,
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          {language === 'ar' ? 'ذكاء الحضور' : 'Attendance Intelligence'}
        </h2>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <AlertTriangle className="w-4 h-4" />
          <span>
            {stats.highAbsenceClasses} {language === 'ar' ? 'صف عالي الغياب' : 'high absence'}
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-slate-600" />
            <p className="text-xs font-medium text-slate-700">
              {language === 'ar' ? 'إجمالي الصفوف' : 'Total Classes'}
            </p>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalClasses}</p>
        </div>

        <div className="bg-red-50 rounded-xl p-3 border border-red-100">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown className="w-4 h-4 text-red-600" />
            <p className="text-xs font-medium text-red-900">
              {language === 'ar' ? 'غياب عالي' : 'High Absence'}
            </p>
          </div>
          <p className="text-2xl font-bold text-red-900">{stats.highAbsenceClasses}</p>
        </div>

        <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-orange-600" />
            <p className="text-xs font-medium text-orange-900">
              {language === 'ar' ? 'قرب الحد' : 'Near Threshold'}
            </p>
          </div>
          <p className="text-2xl font-bold text-orange-900">{stats.studentsCloseToThreshold}</p>
        </div>
      </div>

      {/* Classes with High Absence */}
      {classes.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            {language === 'ar' ? 'صفوف بمعدل غياب عالي' : 'Classes with High Absence Rate'}
          </h3>
          <div className="space-y-2">
            {classes.slice(0, 5).map((cls: any, index: number) => {
              const absenceRate = cls.total > 0 ? Math.round((cls.absent / cls.total) * 100) : 0;
              const isHigh = absenceRate > 20;

              return (
                <motion.div
                  key={`${cls.grade}-${cls.section}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center gap-4 p-3 rounded-xl ${
                    isHigh ? 'bg-red-50 border border-red-100' : 'bg-slate-50'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isHigh ? 'bg-red-100' : 'bg-slate-200'
                  }`}>
                    <Users className={`w-5 h-5 ${isHigh ? 'text-red-600' : 'text-slate-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900">
                      {cls.grade}{cls.section}
                    </p>
                    <p className="text-sm text-slate-600">
                      {cls.present} {language === 'ar' ? 'حاضر' : 'present'} • {cls.absent} {language === 'ar' ? 'غائب' : 'absent'} • {cls.late} {language === 'ar' ? 'متأخر' : 'late'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-2xl font-bold ${isHigh ? 'text-red-600' : 'text-slate-900'}`}>
                      {absenceRate}%
                    </p>
                    <p className="text-xs text-slate-600">
                      {language === 'ar' ? 'غياب' : 'absent'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Students Close to Threshold */}
      {lateStudents.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            {language === 'ar' ? 'طلاب قريبون من حد التأخير' : 'Students Close to Late Threshold'}
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {lateStudents.slice(0, 10).map((student: any, index: number) => {
              const isAtRisk = student.late_count_today >= 2;

              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center gap-4 p-3 rounded-xl ${
                    isAtRisk ? 'bg-orange-50 border border-orange-100' : 'bg-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isAtRisk ? 'bg-orange-100' : 'bg-slate-200'
                  }`}>
                    <Clock className={`w-4 h-4 ${isAtRisk ? 'text-orange-600' : 'text-slate-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {language === 'ar' ? student.full_name_ar : student.full_name_en}
                    </p>
                    <p className="text-xs text-slate-600">
                      {student.grade}{student.section}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isAtRisk ? 'bg-orange-100 text-orange-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {student.late_count_today} {language === 'ar' ? 'تأخير' : 'late'}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {classes.length === 0 && lateStudents.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>{language === 'ar' ? 'لا توجد مشاكل حضور اليوم' : 'No attendance issues today'}</p>
        </div>
      )}
    </div>
  );
}
