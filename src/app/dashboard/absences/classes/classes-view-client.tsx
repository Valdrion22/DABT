'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { createClient } from '@/lib/supabase/client';
import { Calendar, Users, AlertCircle, Clock, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
        .eq('active', true)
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
          .from('users')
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
        .from('daily_attendance_summary')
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {language === 'ar' ? 'الفصول الدراسية' : 'Classes'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'ar'
              ? 'عرض الحضور حسب الفصل'
              : 'View attendance by class'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {language === 'ar' ? 'التاريخ' : 'Date'}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {language === 'ar' ? 'الصف' : 'Grade'}
          </label>
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
      </div>

      {/* Classes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : classes.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">
            {language === 'ar' ? 'لا توجد فصول' : 'No classes found'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => {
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
              <button
                key={cls.id}
                onClick={() =>
                  router.push(
                    `/dashboard/absences/classes/${cls.grade}/${cls.section}?date=${selectedDate}`
                  )
                }
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow text-left"
              >
                {/* Class Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">
                      {language === 'ar' ? cls.name_ar : cls.name_en}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {language === 'ar'
                        ? `الصف ${cls.grade} - ${cls.section}`
                        : `Grade ${cls.grade} - ${cls.section}`}
                    </p>
                  </div>
                  <div
                    className={`text-2xl font-bold ${
                      attendanceRate >= 90
                        ? 'text-green-600'
                        : attendanceRate >= 75
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}
                  >
                    {attendanceRate}%
                  </div>
                </div>

                {/* Teacher */}
                {cls.teachers && (
                  <p className="text-sm text-gray-600 mb-3">
                    {language === 'ar'
                      ? cls.teachers.full_name_ar
                      : cls.teachers.full_name_en}
                  </p>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">
                      {stats.total}{' '}
                      {language === 'ar' ? 'طالب' : 'students'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-gray-700">
                      {stats.present}{' '}
                      {language === 'ar' ? 'حاضر' : 'present'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-gray-700">
                      {stats.absent}{' '}
                      {language === 'ar' ? 'غائب' : 'absent'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span className="text-gray-700">
                      {stats.late} {language === 'ar' ? 'متأخر' : 'late'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
