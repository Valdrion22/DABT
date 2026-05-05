'use client';

/**
 * Period Grid View Component
 * Displays attendance grid with 8 periods per student
 * Allows hover for details and click to edit
 */

import { useState } from 'react';
import { CheckCircle, XCircle, Shield, AlertCircle, Clock, ExternalLink } from 'lucide-react';
import { PeriodEditModal, type EditData } from './period-edit-modal';
import type { StudentPeriodGrid, AttendanceStatus, AttendanceBadge } from '@/lib/attendance/attendance-types';
import { getAttendanceStatusLabel, getBadgeLabel, getDailyAbsenceLabel } from '@/lib/attendance/attendance-types';

interface PeriodGridViewProps {
  data: StudentPeriodGrid[];
  date: string;
  grade: string;
  section: string;
  schoolId: string;
  onRefresh?: () => void;
}

export function PeriodGridView({ data, date, grade, section, schoolId, onRefresh }: PeriodGridViewProps) {
  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    studentId?: number;
    studentName?: string;
    studentNameEn?: string;
    periodNumber?: number;
    periodId?: string | number;
    recordId?: string;
    currentStatus?: AttendanceStatus;
    contextBadges?: string[];
  }>({ isOpen: false });

  const handleCellClick = (student: StudentPeriodGrid['student'], period: StudentPeriodGrid['periods'][0]) => {
    setEditModal({
      isOpen: true,
      studentId: student.id,
      studentName: student.fullNameAr,
      studentNameEn: student.fullNameEn,
      periodNumber: period.periodNumber,
      periodId: period.periodId,
      recordId: period.recordId,
      currentStatus: period.status,
      contextBadges: period.badges,
    });
  };

  const handleSave = async (editData: EditData) => {
    try {
      const response = await fetch('/api/attendance/edit-period', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save');
      }

      // Refresh data
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      throw error;
    }
  };

  const getStatusIcon = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'excused_absent':
        return <Shield className="w-4 h-4 text-blue-600" />;
      case 'unexcused_absent':
        return <XCircle className="w-4 h-4 text-rose-600" />;
    }
  };

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100';
      case 'excused_absent':
        return 'bg-blue-50 border-blue-200 hover:bg-blue-100';
      case 'unexcused_absent':
        return 'bg-rose-50 border-rose-200 hover:bg-rose-100';
    }
  };

  const getDailyAbsenceColor = (status: string) => {
    switch (status) {
      case 'not_absent':
        return 'bg-emerald-50 text-emerald-800';
      case 'has_unexcused_absence':
      case 'has_unexcused':
      case 'full_day_absent':
        return 'bg-rose-50 text-rose-800';
      case 'fully_excused':
        return 'bg-blue-50 text-blue-800';
      case 'partial':
        return 'bg-amber-50 text-amber-800';
      default:
        return 'bg-gray-50 text-gray-800';
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>لا توجد بيانات حضور لهذا التاريخ</p>
      </div>
    );
  }

  const periodCount = data[0]?.periods.length || 8;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b-2 border-gray-300">
              <th className="px-4 py-3 text-right font-semibold text-gray-700 sticky right-0 bg-gray-100 z-10">
                الطالب
              </th>
              {Array.from({ length: periodCount }, (_, i) => (
                <th key={i + 1} className="px-3 py-3 text-center font-semibold text-gray-700 min-w-[80px]">
                  {i + 1}
                </th>
              ))}
              <th className="px-4 py-3 text-center font-semibold text-gray-700 min-w-[100px]">
                غياب اليوم
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((studentRow) => (
              <tr key={studentRow.student.id} className="border-b border-gray-200 hover:bg-gray-50">
                {/* Student Name */}
                <td className="px-4 py-3 text-right font-medium text-gray-900 sticky right-0 bg-white z-10">
                  <div>
                    <div className="font-semibold">{studentRow.student.fullNameAr}</div>
                    {studentRow.student.studentIdNumber && (
                      <div className="text-xs text-gray-500">{studentRow.student.studentIdNumber}</div>
                    )}
                  </div>
                </td>

                {/* Period Cells */}
                {studentRow.periods.map((period) => (
                  <td key={period.periodNumber} className="px-2 py-2">
                    <button
                      onClick={() => handleCellClick(studentRow.student, period)}
                      className={`
                        relative w-full h-12 rounded-lg border-2 transition-all
                        flex items-center justify-center gap-1
                        ${getStatusColor(period.status)}
                        group
                      `}
                      title={`${getAttendanceStatusLabel(period.status, 'ar')} - انقر للتعديل`}
                    >
                      {getStatusIcon(period.status)}
                      
                      {/* Badges */}
                      {period.badges.length > 0 && (
                        <div className="absolute -top-1 -right-1">
                          <span className="flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                          </span>
                        </div>
                      )}

                      {/* Late indicator */}
                      {period.isLate && (
                        <Clock className="w-3 h-3 text-amber-600 absolute bottom-1 left-1" />
                      )}

                      {/* Hover tooltip */}
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block z-20">
                        <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg">
                          <div className="font-semibold">{getAttendanceStatusLabel(period.status, 'ar')}</div>
                          {period.badges.map((badge) => (
                            <div key={badge} className="text-amber-300 mt-1">
                              {getBadgeLabel(badge as AttendanceBadge, 'ar')}
                            </div>
                          ))}
                          {period.isLate && (
                            <div className="text-amber-300 mt-1">
                              متأخر {period.lateMinutes} دقيقة
                            </div>
                          )}
                          {period.editedBy && (
                            <div className="text-gray-400 mt-1 text-[10px]">
                              عدّله: {period.editedBy}
                            </div>
                          )}
                          <div className="text-gray-400 mt-1">انقر للتعديل</div>
                        </div>
                      </div>
                    </button>
                  </td>
                ))}

                {/* Daily Absence */}
                <td className="px-4 py-3 text-center">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getDailyAbsenceColor(studentRow.dailyAbsence)}`}>
                    {getDailyAbsenceLabel(studentRow.dailyAbsence, 'ar')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{data.length}</div>
          <div className="text-sm text-gray-600">إجمالي الطلاب</div>
        </div>
        <div className="bg-emerald-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-emerald-900">
            {data.reduce((sum, s) => sum + s.summary.present, 0)}
          </div>
          <div className="text-sm text-emerald-700">حاضر</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-900">
            {data.reduce((sum, s) => sum + s.summary.excused, 0)}
          </div>
          <div className="text-sm text-blue-700">غائب بعذر</div>
        </div>
        <div className="bg-rose-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-rose-900">
            {data.reduce((sum, s) => sum + s.summary.unexcused, 0)}
          </div>
          <div className="text-sm text-rose-700">غائب بدون عذر</div>
        </div>
      </div>

      {/* Edit Modal */}
      {editModal.isOpen && editModal.studentId && editModal.periodId && (
        <PeriodEditModal
          isOpen={editModal.isOpen}
          onClose={() => setEditModal({ isOpen: false })}
          onSave={handleSave}
          studentName={editModal.studentName || ''}
          studentNameEn={editModal.studentNameEn}
          periodNumber={editModal.periodNumber || 1}
          date={date}
          currentStatus={editModal.currentStatus || 'unexcused_absent'}
          contextBadges={editModal.contextBadges}
          recordId={editModal.recordId}
          studentId={editModal.studentId}
          periodId={editModal.periodId}
          schoolId={schoolId}
        />
      )}
    </>
  );
}
