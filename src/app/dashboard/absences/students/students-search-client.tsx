'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/hooks/use-debounce';
import { useTranslation } from '@/lib/i18n';
import {
  ChevronLeft,
  Search,
  Users,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Clock,
  UserPlus,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface StudentsSearchClientProps {
  schoolId: string;
  userId: string;
}

export function StudentsSearchClient({ schoolId, userId }: StudentsSearchClientProps) {
  const router = useRouter();
  const { language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [requestingStudents, setRequestingStudents] = useState<Set<string>>(new Set());
  const [requestedStudents, setRequestedStudents] = useState<Set<string>>(new Set());

  useUnifiedRealtime({ schoolId, userId, role: 'attendance_officer' });
  
  // Search students
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['student-search', schoolId, debouncedSearch],
    queryFn: async () => {
      if (debouncedSearch.length < 2) return { data: [] };
      
      const response = await fetch(
        `/api/attendance-officer/search?q=${encodeURIComponent(debouncedSearch)}&schoolId=${schoolId}`
      );
      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    enabled: debouncedSearch.length >= 2,
    staleTime: 2 * 60 * 1000,
  });
  
  const students = searchResults?.data || [];
  
  // Calculate late equivalent
  const getLateEquivalent = (lateCount: number, threshold: number = 5) => {
    return Math.floor(lateCount / threshold);
  };
  
  const handleRequestToOffice = async (student: any, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const studentName = language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar;
    
    if (!confirm(language === 'ar' 
      ? `هل تريد طلب ${studentName} للحضور إلى المكتب؟`
      : `Request ${studentName} to come to the office?`)) {
      return;
    }
    
    setRequestingStudents(prev => new Set(prev).add(student.id));
    
    try {
      const response = await fetch('/api/attendance-officer/request-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          schoolId: schoolId,
        }),
      });
      
      if (!response.ok) throw new Error('Request failed');
      
      setRequestedStudents(prev => new Set(prev).add(student.id));
      setTimeout(() => {
        setRequestedStudents(prev => {
          const next = new Set(prev);
          next.delete(student.id);
          return next;
        });
      }, 3000);
    } catch (error) {
      alert(language === 'ar' ? 'فشل الطلب' : 'Request failed');
    } finally {
      setRequestingStudents(prev => {
        const next = new Set(prev);
        next.delete(student.id);
        return next;
      });
    }
  };
  
  return (
    <div className="w-full space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/dashboard/absences')}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {language === 'ar' ? 'بحث عن طالب' : 'Student Search'}
          </h1>
          <p className="text-slate-500 mt-1">
            {language === 'ar' 
              ? 'البحث عن سجل غياب طالب معين' 
              : 'Search for a specific student\'s absence record'}
          </p>
        </div>
      </div>
      
      {/* Search Box */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="relative max-w-3xl mx-auto">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' 
              ? 'ابحث بالاسم، رقم الطالب، الفصل...' 
              : 'Search by name, student ID, class...'}
            className="w-full pl-16 pr-6 py-5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all text-lg"
            autoFocus
          />
          {isLoading && (
            <div className="absolute right-6 top-1/2 -translate-y-1/2">
              <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        
        <p className="text-center text-sm text-slate-500 mt-4">
          {language === 'ar' 
            ? 'اكتب حرفين على الأقل للبحث' 
            : 'Type at least 2 characters to search'}
        </p>
      </div>
      
      {/* Results */}
      {searchQuery.length >= 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {language === 'ar' ? 'نتائج البحث' : 'Search Results'}
            </h2>
            {students.length > 0 && (
              <span className="text-sm text-slate-500">
                {students.length} {language === 'ar' ? 'نتيجة' : 'results'}
              </span>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 animate-pulse">
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
                  <div className="h-20 bg-slate-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
              <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">
                {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
              </p>
              <p className="text-sm text-slate-400 mt-2">
                {language === 'ar' 
                  ? 'جرب البحث باسم مختلف أو رقم طالب' 
                  : 'Try searching with a different name or student ID'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student: any, index: number) => {
                const summary = student.daily_attendance_summary?.[0];
                const lateCount = summary?.late_count_today || 0;
                const lateEquiv = getLateEquivalent(lateCount);
                
                return (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-lg hover:border-indigo-200 transition-all group"
                  >
                    {/* Student Header */}
                    <div 
                      onClick={() => router.push(`/dashboard/absences/students/${student.id}`)}
                      className="flex items-start justify-between mb-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                          <span className="text-lg font-bold text-indigo-600">
                            {(language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar)?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                            {language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar}
                          </p>
                          <p className="text-sm text-slate-500">
                            Grade {student.grade} - {student.section}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                    </div>
                    
                    {/* Quick Stats */}
                    <div 
                      onClick={() => router.push(`/dashboard/absences/students/${student.id}`)}
                      className="cursor-pointer"
                    >
                    {summary ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-500" />
                            <span className="text-sm font-semibold text-slate-700">
                              {language === 'ar' ? 'غائب' : 'Absent'}
                            </span>
                          </div>
                          <span className="text-lg font-bold text-rose-600">
                            {summary.absent_periods || 0}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-amber-500" />
                            <span className="text-sm font-semibold text-slate-700">
                              {language === 'ar' ? 'متأخر' : 'Late'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-amber-600">
                              {lateCount}
                            </span>
                            {lateEquiv > 0 && (
                              <p className="text-xs text-amber-600">
                                ({lateEquiv} {language === 'ar' ? 'غياب معادل' : 'equiv.'})
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                            <span className="text-sm font-semibold text-slate-700">
                              {language === 'ar' ? 'حاضر' : 'Present'}
                            </span>
                          </div>
                          <span className="text-lg font-bold text-emerald-600">
                            {summary.present_periods || 0}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 text-slate-400 text-sm">
                        {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
                      </div>
                    )}
                    </div>
                    
                    {/* View Profile Button */}
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={(e) => handleRequestToOffice(student, e)}
                        disabled={requestingStudents.has(student.id) || requestedStudents.has(student.id)}
                        className={`flex-1 py-2.5 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
                          requestedStudents.has(student.id)
                            ? 'bg-emerald-50 text-emerald-600 cursor-not-allowed'
                            : requestingStudents.has(student.id)
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600'
                        }`}
                      >
                        <UserPlus className="w-4 h-4" />
                        {requestedStudents.has(student.id)
                          ? (language === 'ar' ? 'تم ✓' : 'Requested ✓')
                          : requestingStudents.has(student.id)
                          ? (language === 'ar' ? '...' : '...')
                          : (language === 'ar' ? 'طلب' : 'Request')
                        }
                      </button>
                      <button 
                        onClick={() => router.push(`/dashboard/absences/students/${student.id}`)}
                        className="flex-1 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        {language === 'ar' ? 'عرض' : 'View'}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
      
      {/* Empty State */}
      {searchQuery.length < 2 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
          <Search className="w-20 h-20 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-700 mb-2">
            {language === 'ar' ? 'ابدأ البحث' : 'Start Searching'}
          </h3>
          <p className="text-slate-500">
            {language === 'ar' 
              ? 'اكتب اسم الطالب أو رقمه للعثور على سجل الغياب' 
              : 'Type a student name or ID to find their absence record'}
          </p>
        </div>
      )}
    </div>
  );
}
