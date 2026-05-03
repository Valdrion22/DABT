'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import {
  Calendar,
  Filter,
  ChevronLeft,
  Edit3,
  History,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Download,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { EditStatusModal } from '@/features/attendance-officer/components/edit-status-modal';
import { AuditTrailDrawer } from '@/features/attendance-officer/components/audit-trail-drawer';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface DailyAbsencesClientProps {
  schoolId: string;
  userId: string;
  initialAbsences: any[];
  initialFilters: {
    date?: string;
    grade?: string;
    section?: string;
    status?: string;
  };
}

export function DailyAbsencesClient({
  schoolId,
  userId,
  initialAbsences,
  initialFilters,
}: DailyAbsencesClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { t, language } = useTranslation();

  useUnifiedRealtime({ schoolId, userId, role: 'attendance_officer' });


  const [filters, setFilters] = useState(initialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [viewingAudit, setViewingAudit] = useState<any>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  
  // Fetch absences with filters
  const { data: absencesData, isLoading } = useQuery({
    queryKey: ['daily-absences', schoolId, filters, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.date) params.set('date', filters.date);
      if (filters.grade) params.set('grade', filters.grade);
      if (filters.section) params.set('section', filters.section);
      if (filters.status) params.set('status', filters.status);
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      
      const response = await fetch(`/api/attendance-officer/daily?${params}`);
      if (!response.ok) throw new Error('Failed to fetch absences');
      return response.json();
    },
    initialData: { data: initialAbsences, total: initialAbsences.length },
    staleTime: 2 * 60 * 1000,
  });
  
  const absences = absencesData?.data || [];
  const total = absencesData?.total || 0;
  const totalPages = Math.ceil(total / pageSize);
  
  // Apply filters
  const applyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    if (newFilters.date) params.set('date', newFilters.date);
    if (newFilters.grade) params.set('grade', newFilters.grade);
    if (newFilters.section) params.set('section', newFilters.section);
    if (newFilters.status) params.set('status', newFilters.status);
    
    router.push(`/dashboard/absences/daily?${params}`);
  };
  
  // Reset filters
  const resetFilters = () => {
    const today = new Date().toISOString().split('T')[0];
    applyFilters({ date: today });
  };
  
  // Status badge
  const getStatusBadge = (status: string) => {
    const badges = {
      present: { label: language === 'ar' ? 'حاضر' : 'Present', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
      absent: { label: language === 'ar' ? 'غائب' : 'Absent', color: 'bg-rose-100 text-rose-700', icon: XCircle },
      absent_without_excuse: { label: language === 'ar' ? 'غائب بدون عذر' : 'Absent (No Excuse)', color: 'bg-rose-100 text-rose-700', icon: AlertCircle },
      excused: { label: language === 'ar' ? 'غائب بعذر' : 'Excused', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
      late: { label: language === 'ar' ? 'متأخر' : 'Late', color: 'bg-amber-100 text-amber-700', icon: Clock },
      pending_review: { label: language === 'ar' ? 'يحتاج مراجعة' : 'Needs Review', color: 'bg-purple-100 text-purple-700', icon: AlertCircle },
    };
    
    const badge = badges[status as keyof typeof badges] || badges.pending_review;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${badge.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {badge.label}
      </span>
    );
  };
  
  // Stats
  const stats = {
    total: absences.length,
    absent: absences.filter((a: any) => a.computed_status === 'absent').length,
    late: absences.filter((a: any) => a.computed_status === 'late').length,
    excused: absences.filter((a: any) => a.computed_status === 'excused_absent').length,
    pending: absences.filter((a: any) => a.computed_status === 'pending_review').length,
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
              {language === 'ar' ? 'الغياب اليومي' : 'Daily Absences'}
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              {language === 'ar' ? 'إدارة غياب اليوم حسب الفصل والحصة' : 'Manage today\'s absences by class and period'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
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
          
          <button
            className="px-4 py-2.5 rounded-[12px] font-bold bg-white/95 backdrop-blur-xl text-slate-700 border border-white/60 shadow-sm hover:shadow-md transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" strokeWidth={2.5} />
            {language === 'ar' ? 'تصدير' : 'Export'}
          </button>
        </div>
      </motion.div>
      
      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-5 gap-4"
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'الإجمالي' : 'Total'}</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">{stats.total}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'يحتاج مراجعة' : 'Needs Review'}</p>
          <p className="text-3xl font-bold text-purple-600 tabular-nums">{stats.pending}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'غائب' : 'Absent'}</p>
          <p className="text-3xl font-bold text-rose-600 tabular-nums">{stats.absent}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'متأخر' : 'Late'}</p>
          <p className="text-3xl font-bold text-amber-600 tabular-nums">{stats.late}</p>
        </div>
        <div className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">{language === 'ar' ? 'بعذر' : 'Excused'}</p>
          <p className="text-3xl font-bold text-blue-600 tabular-nums">{stats.excused}</p>
        </div>
      </motion.div>
      
      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-2">
                  {language === 'ar' ? 'التاريخ' : 'Date'}
                </label>
                <input
                  type="date"
                  value={filters.date || ''}
                  onChange={(e) => applyFilters({ ...filters, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all font-medium"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {language === 'ar' ? 'الصف' : 'Grade'}
                </label>
                <select
                  value={filters.grade || ''}
                  onChange={(e) => applyFilters({ ...filters, grade: e.target.value })}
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
                  value={filters.section || ''}
                  onChange={(e) => applyFilters({ ...filters, section: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                >
                  <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                  {['A', 'B', 'C', 'D', 'E'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {language === 'ar' ? 'الحالة' : 'Status'}
                </label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => applyFilters({ ...filters, status: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                >
                  <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                  <option value="pending_review">{language === 'ar' ? 'يحتاج مراجعة' : 'Needs Review'}</option>
                  <option value="absent">{language === 'ar' ? 'غائب' : 'Absent'}</option>
                  <option value="late">{language === 'ar' ? 'متأخر' : 'Late'}</option>
                  <option value="excused">{language === 'ar' ? 'بعذر' : 'Excused'}</option>
                  <option value="present">{language === 'ar' ? 'حاضر' : 'Present'}</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
              >
                {language === 'ar' ? 'إعادة تعيين' : 'Reset'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Absences Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? 'الطالب' : 'Student'}
                </th>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? 'الفصل' : 'Class'}
                </th>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? 'الحالة' : 'Status'}
                </th>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? 'الحصص' : 'Periods'}
                </th>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? 'الحصة الأولى' : 'First Period'}
                </th>
                <th className={`px-6 py-4 text-sm font-bold text-slate-700 ${language === 'ar' ? 'text-left' : 'text-right'}`}>
                  {language === 'ar' ? 'الإجراءات' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-slate-500">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</span>
                    </div>
                  </td>
                </tr>
              ) : absences.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" strokeWidth={2} />
                    <p className="text-slate-500 font-semibold">
                      {language === 'ar' ? 'لا توجد سجلات' : 'No records found'}
                    </p>
                  </td>
                </tr>
              ) : (
                absences.map((record: any) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div>
                        <p className="font-bold text-slate-900 tracking-tight">
                          {language === 'ar' ? record.students?.full_name_ar : record.students?.full_name_en || record.students?.full_name_ar}
                        </p>
                        {record.students?.student_id_number && (
                          <p className="text-sm text-slate-500 font-medium">ID: {record.students.student_id_number}</p>
                        )}
                      </div>
                    </td>
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <span className="text-sm font-bold text-slate-700">
                        Grade {record.students?.grade} - {record.students?.section}
                      </span>
                    </td>
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      {getStatusBadge(record.computed_status)}
                    </td>
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className="text-sm text-slate-600">
                        {record.computed_status === 'pending_review' ? (
                          <span className="text-purple-600 font-semibold">
                            {language === 'ar' ? 'لم يتم التسجيل' : 'Not recorded'}
                          </span>
                        ) : (
                          <>
                            <span className="font-semibold">{record.present_periods || 0}</span> / {record.total_periods || 0}
                          </>
                        )}
                      </div>
                    </td>
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      {record.first_period_status ? getStatusBadge(record.first_period_status) : (
                        <span className="text-xs text-slate-400">{language === 'ar' ? 'غير متوفر' : 'N/A'}</span>
                      )}
                    </td>
                    <td className={`px-6 py-4 ${language === 'ar' ? 'text-left' : 'text-right'}`}>
                      <div className={`flex items-center gap-2 ${language === 'ar' ? 'justify-start' : 'justify-end'}`}>
                        <button
                          onClick={() => setEditingRecord(record)}
                          className="p-2 rounded-[10px] bg-purple-50 hover:bg-purple-100 text-purple-600 transition-colors"
                          title={language === 'ar' ? 'تعديل' : 'Edit'}
                        >
                          <Edit3 className="w-4 h-4" strokeWidth={2.5} />
                        </button>
                        <button
                          onClick={() => setViewingAudit(record)}
                          className="p-2 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                          title={language === 'ar' ? 'السجل' : 'History'}
                        >
                          <History className="w-4 h-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <p className="text-sm text-slate-500 font-medium">
              {language === 'ar' 
                ? `عرض ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, total)} من ${total}`
                : `Showing ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, total)} of ${total}`}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-[10px] bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold"
              >
                {language === 'ar' ? 'السابق' : 'Previous'}
              </button>
              <span className="px-4 py-2 text-sm font-bold text-slate-700 tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-[10px] bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold"
              >
                {language === 'ar' ? 'التالي' : 'Next'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
      
      {/* Edit Modal */}
      {editingRecord && (
        <EditStatusModal
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSuccess={() => {
            setEditingRecord(null);
            queryClient.invalidateQueries({ queryKey: ['daily-absences'] });
          }}
        />
      )}
      
      {/* Audit Drawer */}
      {viewingAudit && (
        <AuditTrailDrawer
          record={viewingAudit}
          onClose={() => setViewingAudit(null)}
        />
      )}
    </div>
  );
}
