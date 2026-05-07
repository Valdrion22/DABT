'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import {
  ChevronLeft,
  Clock,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Filter,
  Info,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface FirstPeriodClientProps {
  schoolId: string;
  userId: string;
  initialData: any[];
  lateThreshold: number;
  initialDate: string;
}

export function FirstPeriodClient({
  schoolId,
  userId,
  initialData,
  lateThreshold,
  initialDate,
}: FirstPeriodClientProps) {
  const router = useRouter();
  const { language } = useTranslation();

  useUnifiedRealtime({ schoolId, userId, role: 'attendance_officer' });
  const [date, setDate] = useState(initialDate);
  const [gradeFilter, setGradeFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Fetch first period data
  const { data: firstPeriodData, isLoading } = useQuery({
    queryKey: ['first-period', schoolId, date],
    queryFn: async () => {
      const response = await fetch(`/api/attendance-officer/first-period?date=${date}`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    initialData: { data: initialData },
    staleTime: 2 * 60 * 1000,
  });
  
  const students = firstPeriodData?.data || [];
  
  // Filter students
  const filteredStudents = students.filter((s: any) => {
    if (gradeFilter && s.students?.grade !== parseInt(gradeFilter)) return false;
    if (sectionFilter && s.students?.section !== sectionFilter) return false;
    return true;
  });
  
  // Calculate stats
  const stats = {
    total: filteredStudents.length,
    computedLate: filteredStudents.filter((s: any) => s.computed_status === 'late').length,
    fullDayAbsent: filteredStudents.filter((s: any) => s.computed_status === 'absent').length,
    excused: filteredStudents.filter((s: any) => s.computed_status === 'excused_absent').length,
  };
  
  // Get status badge
  const getStatusBadge = (status: string, size: 'sm' | 'md' = 'md') => {
    const badges = {
      late: { label: language === 'ar' ? 'متأخر' : 'Late', color: 'bg-amber-100 text-amber-700', icon: Clock },
      absent: { label: language === 'ar' ? 'غائب' : 'Absent', color: 'bg-rose-100 text-rose-700', icon: XCircle },
      excused_absent: { label: language === 'ar' ? 'غائب بعذر' : 'Excused', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
      present: { label: language === 'ar' ? 'حاضر' : 'Present', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
    };
    
    const badge = badges[status as keyof typeof badges] || badges.absent;
    const Icon = badge.icon;
    const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-3 py-1';
    
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full font-bold ${badge.color} ${sizeClass}`}>
        <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        {badge.label}
      </span>
    );
  };
  
  return (
    <div className="w-full space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard/absences')}
            className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/95 backdrop-blur-xl border border-white/60 shadow-sm hover:shadow-md transition-all"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" strokeWidth={2.5} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              {language === 'ar' ? 'الحصة الأولى والتأخير' : 'First Period & Late'}
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              {language === 'ar' 
                ? 'مراجعة غياب الحصة الأولى وحساب التأخير' 
                : 'Review first period absences and late calculations'}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2.5 rounded-[12px] font-bold transition-all flex items-center gap-2 ${
            showFilters
              ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30'
              : 'bg-white/95 backdrop-blur-xl text-slate-700 border border-white/60 shadow-sm hover:shadow-md'
          }`}
        >
          <Filter className="w-4 h-4" strokeWidth={2.5} />
          {language === 'ar' ? 'تصفية' : 'Filters'}
        </button>
      </motion.div>
      
      {/* Rule Explanation Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-[22px] p-6 shadow-lg text-white relative overflow-hidden"
      >
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        
        <div className="relative z-10 flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-white/20 backdrop-blur-sm flex-shrink-0 shadow-lg">
            <Info className="w-7 h-7" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-3 tracking-tight">
              {language === 'ar' ? 'قاعدة التأخير' : 'Late Rule'}
            </h2>
            <div className="space-y-2 text-amber-50">
              <p className="flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-white"></span>
                {language === 'ar' 
                  ? 'غائب في الحصة الأولى + حاضر في حصص لاحقة = متأخر'
                  : 'Absent in first period + present in later periods = Late'}
              </p>
              <p className="flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-white"></span>
                <strong className="tabular-nums">{lateThreshold}</strong> {language === 'ar' ? 'تأخيرات = 1 غياب' : 'lates = 1 absence equivalent'}
              </p>
              <p className="flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-white"></span>
                {language === 'ar' 
                  ? 'غائب طوال اليوم = غياب (ليس تأخير)'
                  : 'Absent all day = Absence (not late)'}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'الإجمالي' : 'Total'}</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">{stats.total}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'محسوب كمتأخر' : 'Computed as Late'}</p>
          <p className="text-3xl font-bold text-amber-600 tabular-nums">{stats.computedLate}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'غائب طوال اليوم' : 'Full Day Absent'}</p>
          <p className="text-3xl font-bold text-rose-600 tabular-nums">{stats.fullDayAbsent}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'بعذر' : 'Excused'}</p>
          <p className="text-3xl font-bold text-blue-600 tabular-nums">{stats.excused}</p>
        </div>
      </motion.div>
      
      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {language === 'ar' ? 'التاريخ' : 'Date'}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {language === 'ar' ? 'الصف' : 'Grade'}
                </label>
                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                >
                  <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => (
                    <option key={g} value={g}>Grade {g}</option>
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
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                >
                  <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                  {['A', 'B', 'C', 'D', 'E'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Students List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {language === 'ar' ? 'الطلاب الغائبون في الحصة الأولى' : 'Students Absent in First Period'}
          </h2>
        </div>
        
        <div className="divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">
                {language === 'ar' ? 'لا يوجد طلاب غائبون في الحصة الأولى' : 'No students absent in first period'}
              </p>
            </div>
          ) : (
            filteredStudents.map((record: any, index: number) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="p-6 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-6">
                  {/* Student Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                        <span className="text-lg font-bold text-indigo-600">
                          {(language === 'ar' ? record.students?.full_name_ar : record.students?.full_name_en || record.students?.full_name_ar)?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-lg">
                          {language === 'ar' ? record.students?.full_name_ar : record.students?.full_name_en || record.students?.full_name_ar}
                        </p>
                        <p className="text-sm text-slate-500">
                          Grade {record.students?.grade} - {record.students?.section}
                          {record.students?.student_id_number && ` • ID: ${record.students.student_id_number}`}
                        </p>
                      </div>
                    </div>
                    
                    {/* Timeline */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2">
                        <span className="text-xs font-semibold text-slate-600">
                          {language === 'ar' ? 'الحصة 1' : 'Period 1'}
                        </span>
                        {getStatusBadge(record.first_period_status, 'sm')}
                      </div>
                      
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2">
                        <span className="text-xs font-semibold text-slate-600">
                          {language === 'ar' ? 'حصص لاحقة' : 'Later Periods'}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {record.present_periods || 0}/{record.total_periods || 0} {language === 'ar' ? 'حاضر' : 'present'}
                        </span>
                      </div>
                      
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2">
                        <span className="text-xs font-semibold text-slate-600">
                          {language === 'ar' ? 'النتيجة' : 'Result'}
                        </span>
                        {getStatusBadge(record.computed_status, 'sm')}
                      </div>
                    </div>
                  </div>
                  
                  {/* Late Count */}
                  {record.computed_status === 'late' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 min-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-amber-600" />
                        <span className="text-sm font-semibold text-amber-900">
                          {language === 'ar' ? 'عدد التأخيرات' : 'Late Count'}
                        </span>
                      </div>
                      <p className="text-3xl font-bold text-amber-600 mb-1">
                        {record.late_count_today || 1}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-amber-200 rounded-full h-2">
                          <div 
                            className="bg-amber-600 h-2 rounded-full transition-all"
                            style={{ width: `${((record.late_count_today || 1) / lateThreshold) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-amber-700">
                          {record.late_count_today || 1}/{lateThreshold}
                        </span>
                      </div>
                      <p className="text-xs text-amber-700 mt-2">
                        {Math.floor((record.late_count_today || 1) / lateThreshold)} {language === 'ar' ? 'غياب معادل' : 'absence equiv.'}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
