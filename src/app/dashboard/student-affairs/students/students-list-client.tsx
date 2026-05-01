'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Users, QrCode, Printer, Heart, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

interface StudentsListClientProps {
  schoolId: string;
}

export function StudentsListClient({ schoolId }: StudentsListClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');

  const { data: students, isLoading } = useQuery({
    queryKey: ['student-affairs-students', schoolId, searchQuery, gradeFilter, sectionFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (gradeFilter !== 'all') params.append('grade', gradeFilter);
      if (sectionFilter !== 'all') params.append('section', sectionFilter);
      
      const response = await fetch(`/api/student-affairs/students?${params}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      const result = await response.json();
      return result.data;
    },
    enabled: !!schoolId,
  });

  const grades = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sections = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'الطلاب' : 'Students'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? `${students?.length || 0} طالب`
                : `${students?.length || 0} students`}
            </p>
          </div>
          <Button onClick={() => router.push('/dashboard/student-affairs')}>
            {language === 'ar' ? 'العودة' : 'Back'}
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'بحث' : 'Search'}
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم الطالب...' : 'Student name...'}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'الصف' : 'Grade'}
              </label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'جميع الصفوف' : 'All Grades'}</option>
                {grades.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'الشعبة' : 'Section'}
              </label>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'جميع الشعب' : 'All Sections'}</option>
                {sections.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Students Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : students && students.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student: any, index: number) => (
              <StudentCard key={student.id} student={student} index={index} language={language} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600">
              {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StudentCard({ student, index, language }: { student: any; index: number; language: string }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl border-2 border-slate-200 p-6 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => router.push(`/dashboard/student-affairs/profile/${student.id}`)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg">
            {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-slate-800">
              {language === 'ar' ? student.full_name_ar : student.full_name_en}
            </h3>
            <p className="text-sm text-slate-600">
              {language === 'ar' ? `${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
            </p>
          </div>
        </div>
        {!student.is_active && (
          <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
            {language === 'ar' ? 'غير نشط' : 'Inactive'}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/dashboard/student-affairs/print-student?student_id=${student.id}`);
          }}
          className="flex-1"
        >
          <QrCode className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'QR' : 'QR'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/dashboard/student-affairs/profile/${student.id}`);
          }}
          className="flex-1"
        >
          <FileText className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'ملف' : 'Profile'}
        </Button>
      </div>
    </motion.div>
  );
}
