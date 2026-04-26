'use client';

import { useState, useMemo } from 'react';
import { Users, Grid3x3, List, Search, Filter, TrendingUp, TrendingDown, AlertTriangle, Award } from 'lucide-react';
import { StudentCard } from '@/features/students/components/student-card';
import { StudentListItem } from '@/features/students/components/student-list-item';
import { StudentProfileModal } from '@/features/students/components/student-profile-modal';
import { useTranslation } from '@/lib/i18n';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];
type ViewMode = 'cards' | 'list';

interface StudentsClientProps {
  students: Student[];
}

export function StudentsClient({ students }: StudentsClientProps) {
  const { t, isRTL } = useTranslation();
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [filterRisk, setFilterRisk] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  // Filter and search students
  const filteredStudents = useMemo(() => {
    let result = students;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s?.full_name_ar.toLowerCase().includes(query) ||
          s.full_name_en?.toLowerCase().includes(query) ||
          s.section.toLowerCase().includes(query) ||
          s.grade.toString().includes(query)
      );
    }

    // Apply risk filter
    if (filterRisk !== 'all') {
      result = result.filter((s) => {
        if (filterRisk === 'low') return Number(s.risk_score ?? 0) < 0.3;
        if (filterRisk === 'medium') return Number(s.risk_score ?? 0) >= 0.3 && Number(s.risk_score ?? 0) < 0.6;
        if (filterRisk === 'high') return Number(s.risk_score ?? 0) >= 0.6;
        return true;
      });
    }

    return result;
  }, [students, searchQuery, filterRisk]);

  // Calculate analytics
  const analytics = useMemo(() => {
    const total = students.length;
    const lowRisk = students.filter((s) => Number(s.risk_score ?? 0) < 0.3).length;
    const mediumRisk = students.filter((s) => Number(s.risk_score ?? 0) >= 0.3 && Number(s.risk_score ?? 0) < 0.6).length;
    const highRisk = students.filter((s) => Number(s.risk_score ?? 0) >= 0.6).length;
    const avgRisk = total > 0 ? students.reduce((sum, s) => sum + Number(s.risk_score ?? 0), 0) / total : 0;

    return {
      total,
      lowRisk,
      mediumRisk,
      highRisk,
      avgRisk,
      lowRiskPercent: total > 0 ? Math.round((lowRisk / total) * 100) : 0,
      mediumRiskPercent: total > 0 ? Math.round((mediumRisk / total) * 100) : 0,
      highRiskPercent: total > 0 ? Math.round((highRisk / total) * 100) : 0,
    };
  }, [students]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20 p-4 md:p-6 lg:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                <Users className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              {t.students.title}
            </h1>
            <p className="text-slate-600 mt-1">{t.students.studentList}</p>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-white rounded-xl p-1 shadow-sm border border-slate-200">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                viewMode === 'cards'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Grid3x3 className="w-4 h-4" />
              {isRTL ? 'بطاقات' : 'Cards'}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                viewMode === 'list'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <List className="w-4 h-4" />
              {isRTL ? 'قائمة' : 'List'}
            </button>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-600">{t.principal.totalStudents}</h3>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{analytics.total}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-600">{isRTL ? 'خطورة منخفضة' : 'Low Risk'}</h3>
              <Award className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-emerald-600">{analytics.lowRisk}</p>
            <p className="text-xs text-slate-500 mt-1">{analytics.lowRiskPercent}% {isRTL ? 'من الإجمالي' : 'of total'}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-600">{isRTL ? 'خطورة متوسطة' : 'Medium Risk'}</h3>
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-3xl font-bold text-amber-600">{analytics.mediumRisk}</p>
            <p className="text-xs text-slate-500 mt-1">{analytics.mediumRiskPercent}% {isRTL ? 'من الإجمالي' : 'of total'}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-600">{t.principal.highRisk}</h3>
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-3xl font-bold text-rose-600">{analytics.highRisk}</p>
            <p className="text-xs text-slate-500 mt-1">{analytics.highRiskPercent}% {isRTL ? 'من الإجمالي' : 'of total'}</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400`} />
              <input
                type="text"
                placeholder={t.students.searchStudent}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent`}
              />
            </div>

            {/* Risk Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-400" />
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value as typeof filterRisk)}
                className="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white"
              >
                <option value="all">{isRTL ? 'جميع مستويات الخطورة' : 'All Risk Levels'}</option>
                <option value="low">{isRTL ? 'خطورة منخفضة' : 'Low Risk'}</option>
                <option value="medium">{isRTL ? 'خطورة متوسطة' : 'Medium Risk'}</option>
                <option value="high">{isRTL ? 'خطورة عالية' : 'High Risk'}</option>
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-3 text-sm text-slate-600">
            {isRTL ? 'عرض' : 'Showing'} <span className="font-semibold text-slate-900">{filteredStudents.length}</span> {isRTL ? 'من' : 'of'}{' '}
            <span className="font-semibold text-slate-900">{analytics.total}</span> {t.principal.students}
          </div>
        </div>

        {/* Students Display */}
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">{isRTL ? 'لم يتم العثور على طلاب' : 'No students found'}</h3>
            <p className="text-slate-600">{isRTL ? 'حاول تعديل البحث أو الفلاتر' : 'Try adjusting your search or filters'}</p>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredStudents.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                onClick={() => setSelectedStudent(student)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="divide-y divide-slate-100">
              {filteredStudents.map((student) => (
                <StudentListItem
                  key={student.id}
                  student={student}
                  onClick={() => setSelectedStudent(student)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <StudentProfileModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
