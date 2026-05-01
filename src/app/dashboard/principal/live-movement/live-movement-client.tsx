'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  MapPin,
  Clock,
  Shield,
  AlertTriangle,
  Timer,
  CheckCircle2,
} from 'lucide-react';

interface LiveMovementClientProps {
  schoolId: string;
  userId: string;
  userRole: string;
}

export function LiveMovementClient({
  schoolId,
  userId,
  userRole,
}: LiveMovementClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['live-movement', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/live-movement');
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30s
  });

  const students = data?.exits || [];
  const overdueStudents = students.filter((s: any) => s.overdue_minutes && s.overdue_minutes > 0);
  const activeStudents = students.filter((s: any) => !s.overdue_minutes || s.overdue_minutes <= 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {language === 'ar' ? 'الحركة المباشرة للطلاب' : 'Live Student Movement'}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {language === 'ar'
                  ? `${students.length} طالب خارج الصف الآن`
                  : `${students.length} students outside now`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-cyan-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'خارج الصف' : 'Outside'}
              </p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{students.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'نشط' : 'Active'}
              </p>
            </div>
            <p className="text-3xl font-bold text-green-900">{activeStudents.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'متأخر' : 'Overdue'}
              </p>
            </div>
            <p className="text-3xl font-bold text-orange-900">{overdueStudents.length}</p>
          </div>
        </div>

        {/* Students List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {language === 'ar' ? 'الطلاب خارج الصف الآن' : 'Students Outside Now'}
          </h2>

          {isLoading ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'لا يوجد طلاب خارج الصف حالياً' : 'No students outside currently'}
            </div>
          ) : (
            <div className="space-y-3">
              {students.map((student: any) => {
                const isOverdue = student.overdue_minutes && student.overdue_minutes > 0;
                const overdueColor =
                  student.overdue_level === 'red'
                    ? 'text-red-600 bg-red-50'
                    : student.overdue_level === 'orange'
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-yellow-600 bg-yellow-50';

                return (
                  <motion.div
                    key={student.exit_id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                      isOverdue ? 'bg-red-50 border border-red-200' : 'bg-slate-50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {language === 'ar' ? student.full_name_ar : student.full_name_en}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-slate-600 mt-1">
                        <span>
                          {student.grade}
                          {student.section}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {language === 'ar'
                            ? student.destination_name_ar
                            : student.destination_name_en}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {language === 'ar' ? 'المعلم:' : 'Teacher:'}{' '}
                        {language === 'ar' ? student.teacher_name_ar : student.teacher_name_en}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {isOverdue ? (
                        <div className={`px-3 py-1 rounded-full ${overdueColor} font-semibold text-sm`}>
                          {language === 'ar' ? 'متأخر' : 'Overdue'} {student.overdue_minutes}m
                        </div>
                      ) : (
                        <div className="text-sm text-slate-600">
                          <Clock className="w-4 h-4 inline mr-1" />
                          {student.duration_minutes}m
                        </div>
                      )}
                      {student.has_health_card && (
                        <div className="flex items-center gap-1 text-xs text-blue-600 mt-2 justify-end">
                          <Shield className="w-3 h-3" />
                          {language === 'ar' ? 'بطاقة صحية' : 'Health Card'}
                        </div>
                      )}
                      {student.requires_scan_return && (
                        <div className="text-xs text-purple-600 mt-1">
                          {language === 'ar' ? 'يتطلب مسح' : 'Scan required'}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
