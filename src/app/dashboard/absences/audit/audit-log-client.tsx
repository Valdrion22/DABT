'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/language-context';
import { useTranslation } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/client';
import { FileText, Calendar, User, Clock, Filter } from 'lucide-react';

interface AuditEntry {
  id: string;
  student_id: number;
  date: string;
  period_number: number | null;
  old_status: string;
  new_status: string;
  changed_by: string;
  changed_at: string;
  reason: string | null;
  source: string;
  student?: {
    full_name_ar: string;
    full_name_en: string;
    grade: number;
    section: string;
  };
  changer?: {
    full_name_ar: string;
    full_name_en: string;
  };
}

interface AuditLogClientProps {
  schoolId: string;
}

export function AuditLogClient({ schoolId }: AuditLogClientProps) {
  const { language } = useLanguage();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    studentSearch: '',
    oldStatus: '',
    newStatus: '',
  });
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    loadAuditLog();
  }, [filters, page]);

  async function loadAuditLog() {
    setLoading(true);
    const supabase = createClient();

    try {
      let query = supabase
        .from('audit_logs')
        .select(
          `
          *
        `,
          { count: 'exact' }
        )
        .eq('school_id', schoolId)
        .eq('entity_table', 'attendance_records')
        .gte('created_at', `${filters.startDate}T00:00:00`)
        .lte('created_at', `${filters.endDate}T23:59:59`)
        .order('created_at', { ascending: false });

      if (filters.oldStatus) {
        query = query.contains('old_values', { status: filters.oldStatus });
      }

      if (filters.newStatus) {
        query = query.contains('new_values', { status: filters.newStatus });
      }

      const start = (page - 1) * pageSize;
      const end = start + pageSize - 1;
      query = query.range(start, end);

      const { data, error, count } = await query;

      if (error) throw error;

      // Fetch user info separately for entries with changed_by_user_id
      const userIds = [...new Set((data || []).map((e: any) => e.actor_profile_id).filter(Boolean))];
      const studentIds = [...new Set((data || []).map((e: any) => e.new_values?.student_id).filter(Boolean))];
      let usersMap: Record<string, any> = {};
      let studentsMap: Record<string, any> = {};
      
      if (userIds.length > 0) {
        const { data: usersData } = await supabase
          .from('profiles')
          .select('id, full_name_ar, full_name_en')
          .in('id', userIds);
        
        if (usersData) {
          usersMap = Object.fromEntries(usersData.map(u => [u.id, u]));
        }
      }
      if (studentIds.length > 0) {
        const { data: studentsData } = await supabase
          .from('students')
          .select('id, full_name_ar, full_name_en, grade, section')
          .in('id', studentIds);
        if (studentsData) {
          studentsMap = Object.fromEntries(studentsData.map((s: any) => [s.id, s]));
        }
      }

      setEntries(
        (data || [])
          .map((entry: any) => ({
            ...entry,
            date: entry.new_values?.date || entry.created_at?.slice(0, 10),
            period_number: entry.new_values?.period_number ?? null,
            old_status: entry.old_values?.status || '',
            new_status: entry.new_values?.status || '',
            reason: entry.new_values?.change_reason || null,
            changed_at: entry.created_at,
            source: entry.action,
            student: entry.new_values?.student_id ? studentsMap[entry.new_values.student_id] : null,
            changer: entry.actor_profile_id ? usersMap[entry.actor_profile_id] : null,
          }))
          .filter((entry: any) => {
            if (!filters.studentSearch) return true;
            const search = filters.studentSearch.toLowerCase();
            return entry.student?.full_name_ar?.toLowerCase().includes(search)
              || entry.student?.full_name_en?.toLowerCase().includes(search);
          })
      );
    } catch (error) {

      console.error('Load audit log error:', error);
    } finally {
      setLoading(false);
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      present: { ar: 'حاضر', en: 'Present' },
      absent: { ar: 'غائب', en: 'Absent' },
      absent_without_excuse: { ar: 'غائب بدون عذر', en: 'Absent (No Excuse)' },
      late: { ar: 'متأخر', en: 'Late' },
      excused_absent: { ar: 'غياب بعذر', en: 'Excused Absent' },
    };
    return labels[status]?.[language] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'text-green-700';
      case 'absent':
      case 'absent_without_excuse':
        return 'text-red-700';
      case 'late':
        return 'text-yellow-700';
      case 'excused_absent':
        return 'text-blue-700';
      default:
        return 'text-gray-700';
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="w-full space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          {language === 'ar' ? 'سجل التدقيق' : 'Audit Log'}
        </h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          {language === 'ar'
            ? 'تتبع جميع التغييرات على سجلات الحضور'
            : 'Track all changes to attendance records'}
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-slate-500" strokeWidth={2.5} />
          <h2 className="font-bold text-slate-900 tracking-tight">
            {language === 'ar' ? 'الفلاتر' : 'Filters'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-2">
              {language === 'ar' ? 'من تاريخ' : 'Start Date'}
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters({ ...filters, startDate: e.target.value })
              }
              className="w-full px-4 py-2.5 border border-slate-200 rounded-[12px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {language === 'ar' ? 'إلى تاريخ' : 'End Date'}
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                setFilters({ ...filters, endDate: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {language === 'ar' ? 'بحث عن طالب' : 'Search Student'}
            </label>
            <input
              type="text"
              value={filters.studentSearch}
              onChange={(e) =>
                setFilters({ ...filters, studentSearch: e.target.value })
              }
              placeholder={
                language === 'ar' ? 'اسم الطالب...' : 'Student name...'
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {language === 'ar' ? 'الحالة القديمة' : 'Old Status'}
            </label>
            <select
              value={filters.oldStatus}
              onChange={(e) =>
                setFilters({ ...filters, oldStatus: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                {language === 'ar' ? 'الكل' : 'All'}
              </option>
              <option value="present">
                {language === 'ar' ? 'حاضر' : 'Present'}
              </option>
              <option value="absent">
                {language === 'ar' ? 'غائب' : 'Absent'}
              </option>
              <option value="late">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </option>
              <option value="excused_absent">
                {language === 'ar' ? 'غياب بعذر' : 'Excused'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {language === 'ar' ? 'الحالة الجديدة' : 'New Status'}
            </label>
            <select
              value={filters.newStatus}
              onChange={(e) =>
                setFilters({ ...filters, newStatus: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                {language === 'ar' ? 'الكل' : 'All'}
              </option>
              <option value="present">
                {language === 'ar' ? 'حاضر' : 'Present'}
              </option>
              <option value="absent">
                {language === 'ar' ? 'غائب' : 'Absent'}
              </option>
              <option value="late">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </option>
              <option value="excused_absent">
                {language === 'ar' ? 'غياب بعذر' : 'Excused'}
              </option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Audit Entries */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="h-24 bg-slate-100 rounded-[18px] animate-pulse"
            />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)]"
        >
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" strokeWidth={2} />
          <p className="text-slate-500 font-semibold">
            {language === 'ar'
              ? 'لا توجد سجلات تدقيق'
              : 'No audit entries found'}
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="bg-white/95 backdrop-blur-xl rounded-[18px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-5 hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] transition-all duration-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  {/* Student Info */}
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-500" strokeWidth={2.5} />
                    <span className="font-bold text-slate-900 tracking-tight">
                      {language === 'ar'
                        ? entry.student?.full_name_ar
                        : entry.student?.full_name_en}
                    </span>
                    <span className="text-sm text-slate-500 font-medium">
                      {language === 'ar'
                        ? `الصف ${entry.student?.grade} - ${entry.student?.section}`
                        : `Grade ${entry.student?.grade} - ${entry.student?.section}`}
                    </span>
                  </div>

                  {/* Status Change */}
                  <div className="flex items-center gap-2 text-sm">
                    <span className={`font-medium ${getStatusColor(entry.old_status)}`}>
                      {getStatusLabel(entry.old_status)}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className={`font-medium ${getStatusColor(entry.new_status)}`}>
                      {getStatusLabel(entry.new_status)}
                    </span>
                    {entry.period_number && (
                      <span className="text-gray-600">
                        ({language === 'ar' ? 'الحصة' : 'Period'}{' '}
                        {entry.period_number})
                      </span>
                    )}
                  </div>

                  {/* Reason */}
                  {entry.reason && (
                    <p className="text-sm text-slate-600 font-medium">
                      {language === 'ar' ? 'السبب: ' : 'Reason: '}
                      {entry.reason}
                    </p>
                  )}

                  {/* Changed By & Time */}
                  <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" strokeWidth={2.5} />
                      <span>
                        {language === 'ar'
                          ? entry.changer?.full_name_ar
                          : entry.changer?.full_name_en}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" strokeWidth={2.5} />
                      <span className="tabular-nums">{formatDateTime(entry.changed_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" strokeWidth={2.5} />
                      <span className="tabular-nums">{entry.date}</span>
                    </div>
                  </div>
                </div>

                {/* Source Badge */}
                <div className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-[8px] font-bold uppercase tracking-wide">
                  {entry.source}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && entries.length > 0 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-slate-200 rounded-[10px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 font-bold transition-colors"
          >
            {language === 'ar' ? 'السابق' : 'Previous'}
          </button>
          <span className="text-sm text-slate-600 font-bold tabular-nums">
            {language === 'ar' ? `صفحة ${page}` : `Page ${page}`}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={entries.length < pageSize}
            className="px-4 py-2 border border-slate-200 rounded-[10px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 font-bold transition-colors"
          >
            {language === 'ar' ? 'التالي' : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
}
