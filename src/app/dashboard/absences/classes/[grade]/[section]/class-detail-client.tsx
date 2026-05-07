'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Calendar, Users, Clock, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface Period {
  id: number;
  period_number: number;
  period_name: string;
  start_time: string;
  end_time: string;
}

interface AttendanceRecord {
  student_id: number;
  period_id: number;
  status: 'present' | 'absent' | 'late' | 'excused';
  scanned_at: string | null;
}

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  student_id_number: string;
  _status?: string;
  _periodAttendance?: Map<number, AttendanceRecord>;
  _lateCount?: number;
  _isLateToday?: boolean;
}

interface ClassDetailClientProps {
  schoolId: string;
  grade: number;
  section: string;
  initialDate?: string;
}

export function ClassDetailClient({
  schoolId,
  grade,
  section,
  initialDate,
}: ClassDetailClientProps) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    initialDate || new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  async function loadData() {
    setLoading(true);
    const supabase = createClient();

    try {
      // Get day of week for selected date
      const dayOfWeek = new Date(selectedDate).getDay();

      // Get periods for this day
      const { data: periodsData, error: periodsError } = await supabase
        .from('day_templates') /* TODO: Review if periods table is needed */
        .select('id, period_number, period_name, start_time, end_time')
        .eq('school_id', schoolId)
        .eq('day_of_week', dayOfWeek)
        .eq('is_active', true)
        .eq('period_type', 'class')
        .order('period_number', { ascending: true });

      if (periodsError) throw periodsError;
      setPeriods(periodsData || []);

      // Get students
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('id, full_name_ar, full_name_en, student_id_number')
        .eq('school_id', schoolId)
        .eq('grade', String(grade))
        .eq('section', section)
        .eq('is_active', true)
        .order('full_name_ar', { ascending: true });

      if (studentsError) throw studentsError;

      // Get attendance logs for this date
      const { data: attendanceData } = await supabase
        .from('attendance_records')
        .select('student_id, period_id, status, scanned_at')
        .eq('school_id', schoolId)
        .gte('scanned_at', `${selectedDate}T00:00:00`)
        .lte('scanned_at', `${selectedDate}T23:59:59`);

      // Get daily summaries for overall status
      const { data: summariesData } = await supabase
        .from('attendance_daily_summary')
        .select('student_id, computed_status, late_count_today')
        .eq('school_id', schoolId)
        .eq('date', selectedDate);

      const summaryMap = new Map(
        (summariesData || []).map((s) => [s.student_id, s])
      );

      // Build attendance map per student
      const attendanceMap = new Map<number, Map<number, AttendanceRecord>>();
      (attendanceData || []).forEach((record) => {
        if (!attendanceMap.has(record.student_id)) {
          attendanceMap.set(record.student_id, new Map());
        }
        attendanceMap.get(record.student_id)!.set(record.period_id, record);
      });

      const studentsWithAttendance = (studentsData || []).map((student) => {
        const summary = summaryMap.get(student.id);
        const periodAttendance = attendanceMap.get(student.id) || new Map();
        
        // Check if late today: absent in period 1, present in later period
        let isLateToday = false;
        if (periodsData && periodsData.length > 0) {
          const firstPeriod = periodsData[0];
          const firstPeriodRecord = periodAttendance.get(firstPeriod.id);
          
          if (!firstPeriodRecord || firstPeriodRecord.status === 'absent') {
            // Check if present in any later period
            for (let i = 1; i < periodsData.length; i++) {
              const laterRecord = periodAttendance.get(periodsData[i].id);
              if (laterRecord && laterRecord.status === 'present') {
                isLateToday = true;
                break;
              }
            }
          }
        }

        return {
          ...student,
          _status: summary?.computed_status || 'unknown',
          _periodAttendance: periodAttendance,
          _lateCount: summary?.late_count_today || 0,
          _isLateToday: isLateToday,
        };
      });

      setStudents(studentsWithAttendance);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }

  const stats = {
    total: students.length,
    present: students.filter((s) => s._status === 'present').length,
    absent: students.filter(
      (s) => s._status === 'absent' || s._status === 'absent_without_excuse'
    ).length,
    late: students.filter((s) => s._isLateToday).length,
    excused: students.filter((s) => s._status === 'excused_absent').length,
  };

  const getPeriodStatusIcon = (record?: AttendanceRecord) => {
    if (!record) {
      return <XCircle className="w-4 h-4 text-red-500" strokeWidth={2.5} />;
    }
    
    switch (record.status) {
      case 'present':
        return <CheckCircle2 className="w-4 h-4 text-green-500" strokeWidth={2.5} />;
      case 'late':
        return <Clock className="w-4 h-4 text-amber-500" strokeWidth={2.5} />;
      case 'excused':
        return <CheckCircle2 className="w-4 h-4 text-blue-500" strokeWidth={2.5} />;
      default:
        return <XCircle className="w-4 h-4 text-red-500" strokeWidth={2.5} />;
    }
  };

  const getPeriodStatusBg = (record?: AttendanceRecord) => {
    if (!record) return 'bg-red-50';
    
    switch (record.status) {
      case 'present':
        return 'bg-green-50';
      case 'late':
        return 'bg-amber-50';
      case 'excused':
        return 'bg-blue-50';
      default:
        return 'bg-red-50';
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'absent':
      case 'absent_without_excuse':
        return 'bg-red-100 text-red-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'excused_absent':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'present':
        return language === 'ar' ? 'حاضر' : 'Present';
      case 'absent':
      case 'absent_without_excuse':
        return language === 'ar' ? 'غائب' : 'Absent';
      case 'late':
        return language === 'ar' ? 'متأخر' : 'Late';
      case 'excused_absent':
        return language === 'ar' ? 'غياب بعذر' : 'Excused';
      default:
        return language === 'ar' ? 'غير معروف' : 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50">
      <div className="max-w-[1600px] mx-auto p-6 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" strokeWidth={2.5} />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                  {language === 'ar'
                    ? `الصف ${grade} - ${section}`
                    : `Grade ${grade} - ${section}`}
                </h1>
                <p className="text-sm font-medium text-slate-500 mt-0.5">
                  {language === 'ar'
                    ? 'تفاصيل الحضور حسب الحصص'
                    : 'Period-by-period attendance'}
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-purple-50 rounded-[12px] border border-purple-100">
              <Calendar className="w-4 h-4 text-purple-600" strokeWidth={2.5} />
              <span className="text-sm font-semibold text-purple-900">
                {new Date(selectedDate).toLocaleDateString(
                  language === 'ar' ? 'ar-SA' : 'en-US',
                  { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
                )}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Date Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-5"
        >
          <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-2">
            {language === 'ar' ? 'التاريخ' : 'Date'}
          </label>
          <div className="relative max-w-xs">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" strokeWidth={2.5} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-[12px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white text-slate-900 font-medium"
            />
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-5 gap-4"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-slate-500" strokeWidth={2.5} />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90">
                {language === 'ar' ? 'الإجمالي' : 'Total'}
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900 tabular-nums">{stats.total}</div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-[18px] border border-green-200/60 shadow-[0_2px_12px_-2px_rgba(34,197,94,0.15)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-green-700">
                {language === 'ar' ? 'حاضر' : 'Present'}
              </span>
            </div>
            <div className="text-3xl font-bold text-green-700 tabular-nums">
              {stats.present}
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-[18px] border border-red-200/60 shadow-[0_2px_12px_-2px_rgba(239,68,68,0.15)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-red-600" strokeWidth={2.5} />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-red-700">
                {language === 'ar' ? 'غائب' : 'Absent'}
              </span>
            </div>
            <div className="text-3xl font-bold text-red-700 tabular-nums">{stats.absent}</div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-[18px] border border-amber-200/60 shadow-[0_2px_12px_-2px_rgba(245,158,11,0.15)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-amber-600" strokeWidth={2.5} />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-700">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </span>
            </div>
            <div className="text-3xl font-bold text-amber-700 tabular-nums">{stats.late}</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-[18px] border border-blue-200/60 shadow-[0_2px_12px_-2px_rgba(59,130,246,0.15)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-blue-600" strokeWidth={2.5} />
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-blue-700">
                {language === 'ar' ? 'بعذر' : 'Excused'}
              </span>
            </div>
            <div className="text-3xl font-bold text-blue-700 tabular-nums">
              {stats.excused}
            </div>
          </div>
        </motion.div>

        {/* Students Table */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-gradient-to-br from-slate-100 to-slate-50 rounded-[18px] animate-pulse border border-slate-200" />
            ))}
          </motion.div>
        ) : students.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-12"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-[18px] flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-slate-400" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {language === 'ar' ? 'لا يوجد طلاب' : 'No students found'}
              </h3>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] overflow-hidden"
          >
            {/* Info Banner */}
            <div className="bg-gradient-to-r from-purple-50 to-purple-100/50 border-b border-purple-200/60 px-6 py-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                <div>
                  <p className="text-sm font-semibold text-purple-900">
                    {language === 'ar' 
                      ? 'نظام احتساب التأخير: الطالب الغائب في الحصة الأولى والحاضر في حصة لاحقة = متأخر عن اليوم الدراسي'
                      : 'Late calculation: Student absent in first period but present in later period = late to school day'}
                  </p>
                  <p className="text-xs font-medium text-purple-700 mt-1">
                    {language === 'ar'
                      ? '5 تأخرات = 1 غياب بدون عذر'
                      : '5 lates = 1 unexcused absence'}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-[0.08em] text-slate-600 sticky right-0 bg-slate-50 z-10">
                      {language === 'ar' ? 'الطالب' : 'Student'}
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                      {language === 'ar' ? 'الحالة' : 'Status'}
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                      {language === 'ar' ? 'التأخرات' : 'Lates'}
                    </th>
                    {periods.map((period) => (
                      <th
                        key={period.id}
                        className="px-4 py-4 text-center text-xs font-bold uppercase tracking-[0.08em] text-slate-600 min-w-[100px]"
                      >
                        <div className="flex flex-col items-center gap-1">
                          <span>{language === 'ar' ? `الحصة ${period.period_number}` : `Period ${period.period_number}`}</span>
                          <span className="text-[10px] font-medium text-slate-400 normal-case">
                            {period.start_time.slice(0, 5)} - {period.end_time.slice(0, 5)}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student, index) => {
                    const firstPeriod = periods[0];
                    const firstPeriodRecord = firstPeriod ? student._periodAttendance?.get(firstPeriod.id) : undefined;
                    const isAbsentFirstPeriod = !firstPeriodRecord || firstPeriodRecord.status === 'absent';

                    return (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.02 }}
                        className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                        onClick={() => router.push(`/dashboard/absences/students/${student.id}`)}
                      >
                        <td className="px-6 py-4 sticky right-0 bg-white group-hover:bg-slate-50/50 transition-colors z-10">
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-900">
                              {language === 'ar' ? student.full_name_ar : student.full_name_en}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              {student.student_id_number}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center">
                            {student._isLateToday ? (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-[10px]">
                                <Clock className="w-3.5 h-3.5 text-amber-600" strokeWidth={2.5} />
                                <span className="text-xs font-bold text-amber-700">
                                  {language === 'ar' ? 'متأخر' : 'Late'}
                                </span>
                              </div>
                            ) : student._status === 'present' ? (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-[10px]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" strokeWidth={2.5} />
                                <span className="text-xs font-bold text-green-700">
                                  {language === 'ar' ? 'حاضر' : 'Present'}
                                </span>
                              </div>
                            ) : student._status === 'absent' || student._status === 'absent_without_excuse' ? (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-[10px]">
                                <XCircle className="w-3.5 h-3.5 text-red-600" strokeWidth={2.5} />
                                <span className="text-xs font-bold text-red-700">
                                  {language === 'ar' ? 'غائب' : 'Absent'}
                                </span>
                              </div>
                            ) : student._status === 'excused_absent' ? (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-[10px]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" strokeWidth={2.5} />
                                <span className="text-xs font-bold text-blue-700">
                                  {language === 'ar' ? 'بعذر' : 'Excused'}
                                </span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-[10px]">
                                <AlertCircle className="w-3.5 h-3.5 text-slate-600" strokeWidth={2.5} />
                                <span className="text-xs font-bold text-slate-700">
                                  {language === 'ar' ? 'غير معروف' : 'Unknown'}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center">
                            {student._lateCount && student._lateCount > 0 ? (
                              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border ${
                                student._lateCount >= 5 
                                  ? 'bg-red-50 border-red-200' 
                                  : student._lateCount >= 3
                                  ? 'bg-amber-50 border-amber-200'
                                  : 'bg-yellow-50 border-yellow-200'
                              }`}>
                                <Clock className={`w-3.5 h-3.5 ${
                                  student._lateCount >= 5 
                                    ? 'text-red-600' 
                                    : student._lateCount >= 3
                                    ? 'text-amber-600'
                                    : 'text-yellow-600'
                                }`} strokeWidth={2.5} />
                                <span className={`text-sm font-bold tabular-nums ${
                                  student._lateCount >= 5 
                                    ? 'text-red-700' 
                                    : student._lateCount >= 3
                                    ? 'text-amber-700'
                                    : 'text-yellow-700'
                                }`}>
                                  {student._lateCount}
                                </span>
                                {student._lateCount >= 5 && (
                                  <span className="text-[10px] font-bold text-red-600">
                                    {language === 'ar' ? '(غياب)' : '(Absence)'}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs font-medium text-slate-400">-</span>
                            )}
                          </div>
                        </td>
                        {periods.map((period, periodIndex) => {
                          const record = student._periodAttendance?.get(period.id);
                          const isFirstPeriod = periodIndex === 0;
                          
                          return (
                            <td
                              key={period.id}
                              className={`px-4 py-4 text-center ${
                                isFirstPeriod && isAbsentFirstPeriod
                                  ? 'bg-amber-50/30'
                                  : ''
                              }`}
                            >
                              <div className="flex justify-center">
                                <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${getPeriodStatusBg(record)} border ${
                                  record?.status === 'present' ? 'border-green-200' :
                                  record?.status === 'late' ? 'border-amber-200' :
                                  record?.status === 'excused' ? 'border-blue-200' :
                                  'border-red-200'
                                }`}>
                                  {getPeriodStatusIcon(record)}
                                </div>
                              </div>
                            </td>
                          );
                        })}
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
