'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, X, AlertCircle, Clock, ExternalLink, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PeriodGridProps {
  date: string;
  grade: string;
  section: string;
  schoolId: string;
  onEditPeriod: (data: EditPeriodData) => void;
}

interface EditPeriodData {
  recordId?: string;
  studentId: string;
  studentName: string;
  periodId: number;
  periodNumber: number;
  periodName: string;
  currentStatus: string;
  contextType?: string;
  badges: string[];
  details: any;
}

interface PeriodStatus {
  periodId: number;
  periodNumber: number;
  periodName: string;
  recordId?: string;
  status: 'present' | 'excused_absent' | 'unexcused_absent';
  contextType?: string;
  contextRefId?: string;
  badges: string[];
  needsReview: boolean;
  isLate?: boolean;
  lateMinutes?: number;
  editedBy?: string;
  editedAt?: string;
  editReason?: string;
  notes?: string;
  details?: any;
}

interface StudentRow {
  student: {
    id: string;
    fullNameAr: string;
    fullNameEn: string;
    studentIdNumber: string;
  };
  periods: PeriodStatus[];
  dailyAbsence: string;
  summary: {
    total: number;
    present: number;
    excused: number;
    unexcused: number;
  };
}

async function fetchPeriodGrid(
  date: string,
  grade: string,
  section: string,
  schoolId: string
) {
  const params = new URLSearchParams({ date, grade, section, schoolId });
  const res = await fetch(`/api/attendance/period-grid?${params}`);
  if (!res.ok) throw new Error('Failed to fetch grid');
  return res.json();
}

export function PeriodAttendanceGrid({
  date,
  grade,
  section,
  schoolId,
  onEditPeriod,
}: PeriodGridProps) {
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['period-grid', date, grade, section, schoolId],
    queryFn: () => fetchPeriodGrid(date, grade, section, schoolId),
    refetchInterval: 30000, // Refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center text-red-600">
          <AlertCircle className="h-8 w-8 mx-auto mb-2" />
          <p>فشل تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const periods = data?.data?.periods || [];
  const students: StudentRow[] = data?.data?.students || [];

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-muted">
            <th className="border p-2 text-right sticky right-0 bg-muted z-10 min-w-[200px]">
              الطالب
            </th>
            {periods.map((period: any) => (
              <th key={period.id} className="border p-2 text-center min-w-[80px]">
                <div className="font-semibold">{period.number}</div>
                <div className="text-xs text-muted-foreground">{period.name}</div>
              </th>
            ))}
            <th className="border p-2 text-center min-w-[100px]">
              غياب اليوم
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((row) => (
            <tr key={row.student.id} className="hover:bg-muted/50">
              <td className="border p-2 sticky right-0 bg-background z-10">
                <div className="font-medium">{row.student.fullNameAr}</div>
                <div className="text-xs text-muted-foreground">
                  {row.student.studentIdNumber}
                </div>
              </td>
              {row.periods.map((period) => {
                const cellKey = `${row.student.id}-${period.periodNumber}`;
                const isHovered = hoveredCell === cellKey;

                return (
                  <td
                    key={period.periodNumber}
                    className="border p-1 text-center relative cursor-pointer"
                    onMouseEnter={() => setHoveredCell(cellKey)}
                    onMouseLeave={() => setHoveredCell(null)}
                    onClick={() => {
                      onEditPeriod({
                        recordId: period.recordId,
                        studentId: row.student.id,
                        studentName: row.student.fullNameAr,
                        periodId: period.periodId,
                        periodNumber: period.periodNumber,
                        periodName: period.periodName,
                        currentStatus: period.status,
                        contextType: period.contextType,
                        badges: period.badges,
                        details: period.details,
                      });
                    }}
                  >
                    <PeriodCell
                      status={period.status}
                      badges={period.badges}
                      isHovered={isHovered}
                      details={period}
                    />
                  </td>
                );
              })}
              <td className="border p-2 text-center">
                <DailyAbsenceBadge status={row.dailyAbsence} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PeriodCell({
  status,
  badges,
  isHovered,
  details,
}: {
  status: string;
  badges: string[];
  isHovered: boolean;
  details: PeriodStatus;
}) {
  const statusConfig = {
    present: {
      icon: Check,
      color: 'text-green-600',
      bg: 'bg-green-50',
      label: 'حاضر',
    },
    excused_absent: {
      icon: AlertCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      label: 'غائب بعذر',
    },
    unexcused_absent: {
      icon: X,
      color: 'text-red-600',
      bg: 'bg-red-50',
      label: 'غائب بدون عذر',
    },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.unexcused_absent;
  const Icon = config.icon;

  const hasAuthorizedExit = badges.includes('authorized_exit');
  const needsReview = badges.includes('needs_review');
  const isLate = badges.includes('late');

  return (
    <div className={cn('relative p-2 rounded transition-all', config.bg)}>
      <div className="flex items-center justify-center gap-1">
        <Icon className={cn('h-4 w-4', config.color)} />
        {hasAuthorizedExit && (
          <ExternalLink className="h-3 w-3 text-teal-600" />
        )}
        {isLate && (
          <Clock className="h-3 w-3 text-orange-600" />
        )}
      </div>

      {needsReview && (
        <div className="absolute top-0 left-0 w-2 h-2 bg-amber-500 rounded-full" />
      )}

      {isHovered && (
        <div className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 bg-popover border rounded-lg shadow-lg min-w-[200px] text-right">
          <div className="text-xs space-y-1">
            <div className="font-semibold">{config.label}</div>
            {hasAuthorizedExit && (
              <div className="text-teal-600">خارج بإذن</div>
            )}
            {isLate && details.lateMinutes && (
              <div className="text-orange-600">تأخر {details.lateMinutes} دقيقة</div>
            )}
            {needsReview && (
              <div className="text-amber-600">يحتاج مراجعة</div>
            )}
            {details.editedAt && (
              <div className="text-muted-foreground mt-2 pt-2 border-t">
                تم التعديل: {new Date(details.editedAt).toLocaleString('ar')}
              </div>
            )}
            {details.editReason && (
              <div className="text-muted-foreground">
                السبب: {details.editReason}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DailyAbsenceBadge({ status }: { status: string }) {
  const config = {
    has_unexcused: {
      label: 'نعم',
      color: 'bg-red-100 text-red-700',
    },
    fully_excused: {
      label: 'معذور',
      color: 'bg-blue-100 text-blue-700',
    },
    not_absent: {
      label: 'لا',
      color: 'bg-green-100 text-green-700',
    },
    partial: {
      label: 'جزئي',
      color: 'bg-orange-100 text-orange-700',
    },
    no_records: {
      label: '-',
      color: 'bg-gray-100 text-gray-500',
    },
  };

  const badge = config[status as keyof typeof config] || config.no_records;

  return (
    <span className={cn('px-2 py-1 rounded text-xs font-medium', badge.color)}>
      {badge.label}
    </span>
  );
}
