'use client';

import { useState, useEffect } from 'react';
import { useLanguageContext } from '@/contexts/language-context';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Calendar, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  student_id_number: string;
  _status?: string;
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
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    initialDate || new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    loadStudents();
  }, [selectedDate]);

  async function loadStudents() {
    setLoading(true);
    const supabase = createClient();

    try {
      // Get students
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('id, full_name_ar, full_name_en, student_id_number')
        .eq('school_id', Number(schoolId))
        .eq('grade', grade)
        .eq('section', section)
        .eq('is_active', true)
        .order('full_name_ar', { ascending: true });

      if (studentsError) throw studentsError;

      // Get attendance summaries
      const { data: summariesData } = await supabase
        .from('daily_attendance_summary')
        .select('student_id, computed_status')
        .eq('school_id', schoolId)
        .eq('date', selectedDate);

      const summaryMap = new Map(
        (summariesData || []).map((s) => [s.student_id, s.computed_status])
      );

      const studentsWithStatus = (studentsData || []).map((student) => ({
        ...student,
        _status: summaryMap.get(student.id) || 'unknown',
      }));

      setStudents(studentsWithStatus);
    } catch (error) {
      console.error('Load students error:', error);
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
    late: students.filter((s) => s._status === 'late').length,
    excused: students.filter((s) => s._status === 'excused_absent').length,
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {language === 'ar'
              ? `الصف ${grade} - ${section}`
              : `Grade ${grade} - ${section}`}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'ar'
              ? 'تفاصيل حضور الفصل'
              : 'Class attendance details'}
          </p>
        </div>
      </div>

      {/* Date Filter */}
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

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {language === 'ar' ? 'الإجمالي' : 'Total'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-700 mb-1">
            {language === 'ar' ? 'حاضر' : 'Present'}
          </div>
          <div className="text-2xl font-bold text-green-900">
            {stats.present}
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-700 mb-1">
            {language === 'ar' ? 'غائب' : 'Absent'}
          </div>
          <div className="text-2xl font-bold text-red-900">{stats.absent}</div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-sm text-yellow-700 mb-1">
            {language === 'ar' ? 'متأخر' : 'Late'}
          </div>
          <div className="text-2xl font-bold text-yellow-900">{stats.late}</div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-700 mb-1">
            {language === 'ar' ? 'بعذر' : 'Excused'}
          </div>
          <div className="text-2xl font-bold text-blue-900">
            {stats.excused}
          </div>
        </div>
      </div>

      {/* Students List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">
            {language === 'ar' ? 'لا يوجد طلاب' : 'No students found'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  {language === 'ar' ? 'الاسم' : 'Name'}
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  {language === 'ar' ? 'رقم الطالب' : 'Student ID'}
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  {language === 'ar' ? 'الحالة' : 'Status'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() =>
                    router.push(`/dashboard/absences/students/${student.id}`)
                  }
                >
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {language === 'ar'
                      ? student.full_name_ar
                      : student.full_name_en}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {student.student_id_number}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        student._status
                      )}`}
                    >
                      {getStatusLabel(student._status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
