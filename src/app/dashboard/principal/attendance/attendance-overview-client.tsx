'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Users,
  UserCheck,
  UserX,
  Clock,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

interface AttendanceOverviewClientProps {
  schoolId: string;
  userId: string;
  userRole: string;
}

export function AttendanceOverviewClient({
  schoolId,
  userId,
  userRole,
}: AttendanceOverviewClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const { data: overview, isLoading } = useQuery({
    queryKey: ['attendance-overview', schoolId, selectedDate],
    queryFn: async () => {
      const response = await fetch(`/api/leadership/attendance?date=${selectedDate}`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
  });

  const stats = overview || {
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    excusedCount: 0,
    attendanceRate: 0,
    firstPeriodLateCount: 0,
    classesByStatus: [],
    lateStudents: [],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard/principal')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {language === 'ar' ? 'نظرة عامة على الحضور' : 'Attendance Overview'}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {language === 'ar' ? 'ملخص الحضور اليومي' : 'Daily attendance summary'}
                </p>
              </div>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-purple-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'إجمالي الطلاب' : 'Total Students'}
              </p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.totalStudents}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <UserCheck className="w-5 h-5 text-green-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'حاضر' : 'Present'}
              </p>
            </div>
            <p className="text-3xl font-bold text-green-900">{stats.presentCount}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <UserX className="w-5 h-5 text-red-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'غائب' : 'Absent'}
              </p>
            </div>
            <p className="text-3xl font-bold text-red-900">{stats.absentCount}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-orange-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </p>
            </div>
            <p className="text-3xl font-bold text-orange-900">{stats.lateCount}</p>
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-900 mb-1">
                {language === 'ar' ? 'نسبة الحضور' : 'Attendance Rate'}
              </p>
              <p className="text-4xl font-bold text-green-900">{stats.attendanceRate}%</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-600" />
          </div>
        </div>

        {/* Classes Grid */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {language === 'ar' ? 'الحضور حسب الصف' : 'Attendance by Class'}
          </h2>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </div>
          ) : stats.classesByStatus.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.classesByStatus.map((cls: any) => (
                <motion.div
                  key={`${cls.grade}-${cls.section}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-slate-900">
                      {cls.grade}
                      {cls.section}
                    </p>
                    <span className="text-sm font-semibold text-green-600">
                      {cls.attendance_rate}%
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {language === 'ar' ? 'حاضر' : 'Present'}
                      </span>
                      <span className="font-medium text-green-600">{cls.present}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {language === 'ar' ? 'غائب' : 'Absent'}
                      </span>
                      <span className="font-medium text-red-600">{cls.absent}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {language === 'ar' ? 'متأخر' : 'Late'}
                      </span>
                      <span className="font-medium text-orange-600">{cls.late}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Late Students */}
        {stats.lateStudents.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              {language === 'ar' ? 'الطلاب المتأخرون' : 'Late Students'}
            </h2>
            <div className="space-y-3">
              {stats.lateStudents.map((student: any) => (
                <div
                  key={student.id}
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    student.close_to_threshold ? 'bg-orange-50 border border-orange-200' : 'bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {language === 'ar' ? student.full_name_ar : student.full_name_en}
                    </p>
                    <p className="text-sm text-slate-600">
                      {student.grade}
                      {student.section}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600">
                      {student.late_count_today} {language === 'ar' ? 'مرات اليوم' : 'times today'}
                    </p>
                    {student.close_to_threshold && (
                      <p className="text-xs text-orange-600 flex items-center gap-1 justify-end mt-1">
                        <AlertCircle className="w-3 h-3" />
                        {language === 'ar' ? 'قريب من الحد' : 'Close to threshold'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
