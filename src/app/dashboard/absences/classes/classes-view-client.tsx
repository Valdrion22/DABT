'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { useTranslation } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/client';
import { Calendar, Users, AlertCircle, Clock, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface ClassData {
  id: string;
  grade: number;
  section: string;
  name_ar: string;
  name_en: string;
  teacher_id: string;
  teachers: {
    full_name_ar: string;
    full_name_en: string;
  } | null;
  _stats?: {
    total: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
  };
}

interface ClassesViewClientProps {
  schoolId: string;
}

export function ClassesViewClient({ schoolId }: ClassesViewClientProps) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedGrade, setSelectedGrade] = useState<string>('all');

  useEffect(() => {
    loadClasses();
  }, [selectedDate, selectedGrade]);

  async function loadClasses() {
    setLoading(true);
    const supabase = createClient();

    try {
      // Get classes (compat view over class_sessions)
      let query = supabase
        .from('classes')
        .select('id, grade, section, name_ar, name_en, teacher_id')
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .order('grade', { ascending: true })
        .order('section', { ascending: true }) as any;

      if (selectedGrade !== 'all') {
        query = query.eq('grade', selectedGrade);
      }

      const { data: classesData, error: classesError } = await query;

      if (classesError) throw classesError;

      // Resolve teacher names from users (classes.teacher_id refs users.id)
      const teacherIds: string[] = Array.from(
        new Set(
          (classesData || [])
            .map((c: any) => c.teacher_id)
            .filter((id: any): id is string => typeof id === 'string')
        )
      );
      const teacherMap = new Map<string, { full_name_ar: string; full_name_en: string }>();
      if (teacherIds.length) {
        const { data: usersData } = await supabase
          .from('profiles')
          .select('id, full_name_ar, full_name_en')
          .in('id', teacherIds);
        (usersData || []).forEach((u: any) => {
          teacherMap.set(u.id, { full_name_ar: u.full_name_ar, full_name_en: u.full_name_en });
        });
      }

      // Get students for each class
      const { data: studentsData } = await supabase
        .from('students')
        .select('id, grade, section')
        .eq('school_id', schoolId)
        .eq('is_active', true);

      // Get attendance summaries for selected date
      const { data: summariesData } = await supabase
        .from('attendance_daily_summary')
        .select('student_id, computed_status')
        .eq('school_id', schoolId)
        .eq('date', selectedDate);

      // Build summary map
      const summaryMap = new Map(
        (summariesData || []).map((s) => [s.student_id, s.computed_status])
      );

      // Calculate stats per class
      const classesWithStats = (classesData || []).map((cls: any) => {
        const classStudents = (studentsData || []).filter(
          (s) => s.grade === cls.grade && s.section === cls.section
        );

        const stats = {
          total: classStudents.length,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
        };

        classStudents.forEach((student) => {
          const status = summaryMap.get(student.id);
          if (status === 'present') stats.present++;
          else if (status === 'absent' || status === 'absent_without_excuse')
            stats.absent++;
          else if (status === 'late') stats.late++;
          else if (status === 'excused_absent') stats.excused++;
        });

        const teachers = cls.teacher_id ? teacherMap.get(cls.teacher_id) : null;
        return { ...cls, teachers, _stats: stats };
      });

      setClasses(classesWithStats);
    } catch (error) {

      console.error('Load classes error:', error);
    } finally {
      setLoading(false);
    }
  }

  const grades = Array.from(new Set(classes.map((c) => c.grade))).sort(
    (a, b) => a - b
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg shadow-purple-500/30">
                <BookOpen className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                  {language === 'ar' ? 'الفصول الدراسية' : 'Classes'}
                </h1>
                <p className="text-sm font-medium text-slate-500 mt-0.5">
                  {language === 'ar'
                    ? 'عرض الحضور حسب الفصل'
                    : 'View attendance by class'}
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

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-5"
        >
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-2">
                {language === 'ar' ? 'التاريخ' : 'Date'}
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" strokeWidth={2.5} />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-[12px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-2">
                {language === 'ar' ? 'الصف' : 'Grade'}
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-[12px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white text-slate-900 font-medium"
              >
                <option value="all">
                  {language === 'ar' ? 'جميع الصفوف' : 'All Grades'}
                </option>
                {grades.map((grade) => (
                  <option key={grade} value={grade}>
                    {language === 'ar' ? `الصف ${grade}` : `Grade ${grade}`}
                  </option>
                ))}
              </select>
            </div>

            {classes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-end"
              >
                <div className="px-5 py-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-[12px] shadow-lg shadow-purple-500/30">
                  <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-purple-200 mb-0.5">
                    {language === 'ar' ? 'إجمالي الفصول' : 'Total Classes'}
                  </div>
                  <div className="text-2xl font-bold text-white tabular-nums">
                    {classes.length}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Classes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="h-72 bg-gradient-to-br from-slate-100 to-slate-50 rounded-[22px] animate-pulse border border-slate-200"
              />
            ))}
          </div>
        ) : classes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-12"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-[18px] flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-slate-400" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {language === 'ar' ? 'لا توجد فصول' : 'No classes found'}
              </h3>
              <p className="text-sm font-medium text-slate-500">
                {language === 'ar'
                  ? 'جرب تغيير الفلاتر أعلاه'
                  : 'Try changing the filters above'}
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls, index) => {
              const stats = cls._stats || {
                total: 0,
                present: 0,
                absent: 0,
                late: 0,
                excused: 0,
              };
              const attendanceRate =
                stats.total > 0
                  ? Math.round((stats.present / stats.total) * 100)
                  : 0;

              return (
                <motion.button
                  key={cls.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 * index }}
                  onClick={() =>
                    router.push(
                      `/dashboard/absences/classes/${cls.grade}/${cls.section}?date=${selectedDate}`
                    )
                  }
                  className="group relative overflow-hidden bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-500 text-left"
                >
                  {/* Top gradient accent */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Card Content */}
                  <div className="p-6">
                    {/* Class Header with Attendance Rate */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-slate-900 mb-1 group-hover:text-purple-600 transition-colors duration-300 tracking-tight">
                          {language === 'ar' ? cls.name_ar : cls.name_en}
                        </h3>
                        <p className="text-sm font-semibold text-slate-500">
                          {language === 'ar'
                            ? `الصف ${cls.grade} - ${cls.section}`
                            : `Grade ${cls.grade} - ${cls.section}`}
                        </p>
                      </div>
                      <div className="flex flex-col items-center">
                        <div
                          className={`text-3xl font-bold tabular-nums ${
                            attendanceRate >= 90
                              ? 'text-green-600'
                              : attendanceRate >= 75
                              ? 'text-amber-600'
                              : 'text-red-600'
                          }`}
                        >
                          {attendanceRate}%
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 mt-1">
                          {language === 'ar' ? 'الحضور' : 'Rate'}
                        </div>
                      </div>
                    </div>

                    {/* Teacher */}
                    {cls.teachers && (
                      <div className="flex items-center gap-2 mb-5 px-3 py-2.5 bg-slate-50 rounded-[12px] border border-slate-100">
                        <Users className="w-4 h-4 text-slate-500 flex-shrink-0" strokeWidth={2.5} />
                        <span className="text-sm font-semibold text-slate-700 truncate">
                          {language === 'ar'
                            ? cls.teachers.full_name_ar
                            : cls.teachers.full_name_en}
                        </span>
                      </div>
                    )}

                    {/* Stats Grid - Enhanced */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-[12px] p-3 border border-slate-200/60">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-4 h-4 text-slate-600" strokeWidth={2.5} />
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">
                            {language === 'ar' ? 'الإجمالي' : 'Total'}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 tabular-nums">
                          {stats.total}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-[12px] p-3 border border-green-200/60">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-green-700">
                            {language === 'ar' ? 'حاضر' : 'Present'}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-green-700 tabular-nums">
                          {stats.present}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-[12px] p-3 border border-red-200/60">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="w-4 h-4 text-red-600" strokeWidth={2.5} />
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-red-700">
                            {language === 'ar' ? 'غائب' : 'Absent'}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-red-700 tabular-nums">
                          {stats.absent}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-[12px] p-3 border border-amber-200/60">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-amber-600" strokeWidth={2.5} />
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-amber-700">
                            {language === 'ar' ? 'متأخر' : 'Late'}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-amber-700 tabular-nums">
                          {stats.late}
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Hint */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className="text-xs font-medium text-slate-500">
                        {language === 'ar' ? 'اضغط لعرض التفاصيل' : 'Click for details'}
                      </span>
                      <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1">
                        <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-purple-600 rounded-[10px] flex items-center justify-center shadow-lg shadow-purple-500/30">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
