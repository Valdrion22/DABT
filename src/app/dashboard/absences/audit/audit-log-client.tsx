'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/language-context';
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
    changedBy: '',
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
        .from('attendance_audit_log')
        .select(
          `
          *,
          students!inner (
            full_name_ar,
            full_name_en,
            grade,
            section
          )
        `,
          { count: 'exact' }
        )
        .eq('school_id', schoolId)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)
        .order('created_at', { ascending: false });

      if (filters.studentSearch) {
        query = query.or(
          `students.full_name_ar.ilike.%${filters.studentSearch}%,students.full_name_en.ilike.%${filters.studentSearch}%`
        );
      }

      if (filters.oldStatus) {
        query = query.eq('old_status', filters.oldStatus);
      }

      if (filters.newStatus) {
        query = query.eq('new_status', filters.newStatus);
      }

      const start = (page - 1) * pageSize;
      const end = start + pageSize - 1;
      query = query.range(start, end);

      const { data, error, count } = await query;

      if (error) throw error;

      // Fetch user info separately for entries with changed_by_user_id
      const userIds = [...new Set((data || []).map((e: any) => e.changed_by_user_id).filter(Boolean))];
      let usersMap: Record<string, any> = {};
      
      if (userIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users')
          .select('id, full_name_ar, full_name_en')
          .in('id', userIds);
        
        if (usersData) {
          usersMap = Object.fromEntries(usersData.map(u => [u.id, u]));
        }
      }

      setEntries(
        (data || []).map((entry: any) => ({
          ...entry,
          student: entry.students,
          changer: entry.changed_by_user_id ? usersMap[entry.changed_by_user_id] : null,
        }))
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {language === 'ar' ? 'سجل التدقيق' : 'Audit Log'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {language === 'ar'
            ? 'تتبع جميع التغييرات على سجلات الحضور'
            : 'Track all changes to attendance records'}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <h2 className="font-semibold text-gray-900">
            {language === 'ar' ? 'الفلاتر' : 'Filters'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {language === 'ar' ? 'من تاريخ' : 'Start Date'}
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters({ ...filters, startDate: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
      </div>

      {/* Audit Entries */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">
            {language === 'ar'
              ? 'لا توجد سجلات تدقيق'
              : 'No audit entries found'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  {/* Student Info */}
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-900">
                      {language === 'ar'
                        ? entry.student?.full_name_ar
                        : entry.student?.full_name_en}
                    </span>
                    <span className="text-sm text-gray-600">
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
                    <p className="text-sm text-gray-600">
                      {language === 'ar' ? 'السبب: ' : 'Reason: '}
                      {entry.reason}
                    </p>
                  )}

                  {/* Changed By & Time */}
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>
                        {language === 'ar'
                          ? entry.changer?.full_name_ar
                          : entry.changer?.full_name_en}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatDateTime(entry.changed_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{entry.date}</span>
                    </div>
                  </div>
                </div>

                {/* Source Badge */}
                <div className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  {entry.source}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && entries.length > 0 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            {language === 'ar' ? 'السابق' : 'Previous'}
          </button>
          <span className="text-sm text-gray-600">
            {language === 'ar' ? `صفحة ${page}` : `Page ${page}`}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={entries.length < pageSize}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            {language === 'ar' ? 'التالي' : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
}
