'use client';

import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  User,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Phone,
  Mail,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface StudentDetailClientProps {
  student: any;
  attendanceHistory: any[];
  schoolId: number;
}

export function StudentDetailClient({ student, attendanceHistory, schoolId }: StudentDetailClientProps) {
  const { isRTL } = useTranslation();
  const router = useRouter();

  const presentCount = attendanceHistory.filter((h) => h.computed_status === 'present').length;
  const absentCount = attendanceHistory.filter((h) => h.computed_status === 'absent').length;
  const lateCount = attendanceHistory.filter((h) => h.computed_status === 'late').length;
  const attendanceRate = attendanceHistory.length > 0 
    ? Math.round((presentCount / attendanceHistory.length) * 100) 
    : 0;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1400px] p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className={`w-5 h-5 text-slate-700 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {isRTL ? student.full_name_ar : student.full_name_en}
            </h1>
            <p className="text-slate-600 mt-1">
              {isRTL ? `الصف ${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm font-semibold text-slate-600">
                {isRTL ? 'حاضر' : 'Present'}
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900">{presentCount}</div>
            <div className="text-xs text-slate-500 mt-1">{attendanceRate}% {isRTL ? 'معدل' : 'rate'}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span className="text-sm font-semibold text-slate-600">
                {isRTL ? 'غائب' : 'Absent'}
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900">{absentCount}</div>
            <div className="text-xs text-slate-500 mt-1">{isRTL ? 'أيام' : 'days'}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <span className="text-sm font-semibold text-slate-600">
                {isRTL ? 'متأخر' : 'Late'}
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900">{lateCount}</div>
            <div className="text-xs text-slate-500 mt-1">{isRTL ? 'مرات' : 'times'}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-slate-600">
                {isRTL ? 'المجموع' : 'Total'}
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900">{attendanceHistory.length}</div>
            <div className="text-xs text-slate-500 mt-1">{isRTL ? 'سجلات' : 'records'}</div>
          </motion.div>
        </div>

        {/* Attendance History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl border-2 border-slate-200 p-6"
        >
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            {isRTL ? 'سجل الحضور' : 'Attendance History'}
          </h2>

          <div className="space-y-3">
            {attendanceHistory.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    record.computed_status === 'present' ? 'bg-green-100' :
                    record.computed_status === 'absent' ? 'bg-red-100' :
                    record.computed_status === 'late' ? 'bg-amber-100' :
                    'bg-blue-100'
                  }`}>
                    {record.computed_status === 'present' ? <CheckCircle2 className="w-5 h-5 text-green-600" /> :
                     record.computed_status === 'absent' ? <XCircle className="w-5 h-5 text-red-600" /> :
                     record.computed_status === 'late' ? <Clock className="w-5 h-5 text-amber-600" /> :
                     <AlertTriangle className="w-5 h-5 text-blue-600" />}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-900">
                      {new Date(record.date).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="text-xs text-slate-500">
                      {record.attended_classes}/{record.total_classes} {isRTL ? 'حصص' : 'periods'}
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  record.computed_status === 'present' ? 'bg-green-50 text-green-700' :
                  record.computed_status === 'absent' ? 'bg-red-50 text-red-700' :
                  record.computed_status === 'late' ? 'bg-amber-50 text-amber-700' :
                  'bg-blue-50 text-blue-700'
                }`}>
                  {record.computed_status === 'present' ? (isRTL ? 'حاضر' : 'Present') :
                   record.computed_status === 'absent' ? (isRTL ? 'غائب' : 'Absent') :
                   record.computed_status === 'late' ? (isRTL ? 'متأخر' : 'Late') :
                   (isRTL ? 'معذور' : 'Excused')}
                </div>
              </motion.div>
            ))}
          </div>

          {attendanceHistory.length === 0 && (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-semibold">
                {isRTL ? 'لا توجد سجلات' : 'No records found'}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
