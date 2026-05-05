'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, CheckSquare, Square, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

interface Student {
  id: number;
  student_id_number: string;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
  card_token: string | null;
  card_issued_at: string | null;
  card_printed_at: string | null;
  is_active: boolean;
}

interface StudentSelectorProps {
  language: 'ar' | 'en';
  selectedStudents: number[];
  onSelectionChange: (studentIds: number[]) => void;
  onStudentsLoaded?: (students: Student[]) => void;
}

export function StudentSelector({
  language,
  selectedStudents,
  onSelectionChange,
  onStudentsLoaded,
}: StudentSelectorProps) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error } = useQuery({
    queryKey: ['student-affairs-students', debouncedSearch, gradeFilter, sectionFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
      });
      
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (gradeFilter) params.append('grade', gradeFilter);
      if (sectionFilter) params.append('section', sectionFilter);

      const response = await fetch(`/api/student-affairs/students?${params}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      return response.json() as Promise<{
        students: Student[];
        total: number;
        page: number;
        totalPages: number;
      }>;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (data?.students && onStudentsLoaded) {
      onStudentsLoaded(data.students);
    }
  }, [data?.students, onStudentsLoaded]);

  const toggleStudent = (studentId: number) => {
    if (selectedStudents.includes(studentId)) {
      onSelectionChange(selectedStudents.filter(id => id !== studentId));
    } else {
      onSelectionChange([...selectedStudents, studentId]);
    }
  };

  const toggleAll = () => {
    if (!data?.students) return;
    
    const allIds = data.students.map(s => s.id);
    const allSelected = allIds.every(id => selectedStudents.includes(id));
    
    if (allSelected) {
      onSelectionChange(selectedStudents.filter(id => !allIds.includes(id)));
    } else {
      const newSelection = [...new Set([...selectedStudents, ...allIds])];
      onSelectionChange(newSelection);
    }
  };

  const isArabic = language === 'ar';

  return (
    <div className="space-y-4">
      {/* Search and filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder={isArabic ? 'بحث بالاسم أو الرقم...' : 'Search by name or ID...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="">{isArabic ? 'جميع الصفوف' : 'All Grades'}</option>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(grade => (
            <option key={grade} value={grade}>{grade}</option>
          ))}
        </select>

        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="">{isArabic ? 'جميع الشعب' : 'All Sections'}</option>
          {['A', 'B', 'C', 'D', 'E', 'F'].map(section => (
            <option key={section} value={section}>{section}</option>
          ))}
        </select>
      </div>

      {/* Selection summary */}
      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
        <span className="text-sm font-medium text-purple-900">
          {isArabic 
            ? `${selectedStudents.length} طالب محدد`
            : `${selectedStudents.length} student${selectedStudents.length !== 1 ? 's' : ''} selected`
          }
        </span>
        <Button
          onClick={toggleAll}
          variant="outline"
          size="sm"
          disabled={!data?.students || data.students.length === 0}
        >
          {data?.students && data.students.every(s => selectedStudents.includes(s.id))
            ? (isArabic ? 'إلغاء تحديد الكل' : 'Deselect All')
            : (isArabic ? 'تحديد الكل' : 'Select All')
          }
        </Button>
      </div>

      {/* Students list */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600 mb-2" />
            <p className="text-sm text-slate-600">
              {isArabic ? 'جاري التحميل...' : 'Loading...'}
            </p>
          </div>
        ) : !data?.students || data.students.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            {isArabic ? 'لا يوجد طلاب' : 'No students found'}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {data.students.map((student) => {
              const isSelected = selectedStudents.includes(student.id);
              const hasToken = !!student.card_token;
              const wasPrinted = !!student.card_printed_at;

              return (
                <button
                  key={student.id}
                  onClick={() => toggleStudent(student.id)}
                  className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center gap-4"
                >
                  <div className="flex-shrink-0">
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-purple-600" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-slate-900 truncate">
                        {isArabic ? student.full_name_ar : student.full_name_en}
                      </h4>
                      {!student.is_active && (
                        <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-600 rounded">
                          {isArabic ? 'غير نشط' : 'Inactive'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <span>{student.grade} - {student.section}</span>
                      {student.student_id_number && (
                        <span className="font-mono">{student.student_id_number}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex-shrink-0 text-right">
                    {wasPrinted ? (
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                        {isArabic ? 'مطبوع' : 'Printed'}
                      </span>
                    ) : hasToken ? (
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                        {isArabic ? 'جاهز' : 'Ready'}
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded">
                        {isArabic ? 'جديد' : 'New'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            variant="outline"
            size="sm"
          >
            {isArabic ? 'السابق' : 'Previous'}
          </Button>
          <span className="text-sm text-slate-600">
            {isArabic 
              ? `صفحة ${page} من ${data.totalPages}`
              : `Page ${page} of ${data.totalPages}`
            }
          </span>
          <Button
            onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
            disabled={page === data.totalPages}
            variant="outline"
            size="sm"
          >
            {isArabic ? 'التالي' : 'Next'}
          </Button>
        </div>
      )}
    </div>
  );
}
