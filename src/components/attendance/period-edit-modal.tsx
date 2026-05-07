'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, FileText, Shield, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  getAttendanceStatusLabel,
  getBadgeLabel,
  normalizeAttendanceStatus,
  type AttendanceStatus,
} from '@/lib/attendance/attendance-types';

interface PeriodEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: EditData) => Promise<void>;
  studentName: string;
  studentNameEn?: string;
  periodNumber: number;
  date: string;
  currentStatus: AttendanceStatus | string;
  contextBadges?: string[];
  recordId?: string;
  studentId: number;
  periodId: string | number;
  schoolId: string;
  originalRecord?: {
    markedBy?: string;
    markedAt?: string;
    editedBy?: string;
    editedAt?: string;
    editReason?: string;
  };
}

export interface EditData {
  recordId?: string;
  studentId: number;
  date: string;
  periodId: string | number;
  periodNumber: number;
  newStatus: AttendanceStatus;
  reason: string;
  notes?: string;
  schoolId: string;
}

const STATUS_OPTIONS = [
  {
    value: 'present' as const,
    icon: CheckCircle,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200 hover:bg-emerald-100',
  },
  {
    value: 'excused_absent' as const,
    icon: Shield,
    color: 'text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100',
  },
  {
    value: 'unexcused_absent' as const,
    icon: AlertCircle,
    color: 'text-rose-600 bg-rose-50 border-rose-200 hover:bg-rose-100',
  },
];

export function PeriodEditModal({
  isOpen,
  onClose,
  onSave,
  studentName,
  periodNumber,
  date,
  currentStatus,
  contextBadges = [],
  recordId,
  studentId,
  periodId,
  schoolId,
  originalRecord,
}: PeriodEditModalProps) {
  const visibleCurrentStatus = normalizeAttendanceStatus(currentStatus);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus>(visibleCurrentStatus);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedStatus(visibleCurrentStatus);
      setReason('');
      setError(null);
    }
  }, [isOpen, visibleCurrentStatus]);

  const requiresReason =
    selectedStatus === 'excused_absent' ||
    ((visibleCurrentStatus === 'excused_absent' || visibleCurrentStatus === 'unexcused_absent') &&
      selectedStatus === 'present');

  const handleSubmit = async () => {
    if (requiresReason && !reason.trim()) {
      setError('سبب التعديل مطلوب لهذا التغيير');
      return;
    }

    if (selectedStatus === visibleCurrentStatus) {
      setError('الحالة لم تتغير');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave({
        recordId,
        studentId,
        date,
        periodId,
        periodNumber,
        newStatus: selectedStatus,
        reason: reason.trim(),
        notes: notes.trim() || undefined,
        schoolId,
      });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ التعديل');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50"
            onClick={handleClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" dir="rtl">
              <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                <button
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-50"
                >
                  <X className="h-6 w-6" />
                </button>
                <div className="flex-1 text-right">
                  <h2 className="text-xl font-bold text-gray-900">تعديل حالة الحضور</h2>
                  <p className="mt-1 text-sm text-gray-600">{studentName}</p>
                </div>
              </div>

              <div className="space-y-6 p-6">
                <div className="rounded-lg bg-gray-50 p-4 text-right">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">الحصة:</span>
                      <span className="mr-2 font-semibold text-gray-900">{periodNumber}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">التاريخ:</span>
                      <span className="mr-2 font-semibold text-gray-900">{date}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    الحالة الحالية
                  </label>
                  <div className="flex items-center justify-between rounded-lg bg-gray-100 p-3">
                    <div className="flex items-center gap-2">
                      {contextBadges.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-800"
                        >
                          {getBadgeLabel(badge, 'ar')}
                        </span>
                      ))}
                    </div>
                    <span className="font-semibold text-gray-900">
                      {getAttendanceStatusLabel(visibleCurrentStatus, 'ar')}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    الحالة الجديدة *
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {STATUS_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const isSelected = selectedStatus === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setSelectedStatus(option.value)}
                          className={`
                            relative flex items-center justify-between rounded-xl border-2 p-4 transition-all
                            ${isSelected
                              ? `${option.color} border-current ring-2 ring-current/20 ring-offset-2`
                              : 'border-gray-200 bg-white hover:border-gray-300'
                            }
                          `}
                        >
                          <Icon className={`h-5 w-5 ${isSelected ? 'opacity-100' : 'opacity-40'}`} />
                          <div className="mr-3 flex-1 text-right">
                            <div className="font-semibold">
                              {getAttendanceStatusLabel(option.value, 'ar')}
                            </div>
                            <div className="text-xs opacity-70">
                              {getAttendanceStatusLabel(option.value, 'en')}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="text-right">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    سبب التعديل {requiresReason && <span className="text-rose-600">*</span>}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="اشرح سبب تعديل حالة الحضور..."
                    rows={3}
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-right focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    سيتم حفظ هذا السبب في سجل التدقيق
                  </p>
                </div>

                <div className="text-right">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="أي ملاحظات إضافية..."
                    rows={2}
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-right focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                {error && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-right">
                    <p className="text-sm text-rose-800">{error}</p>
                  </div>
                )}

                {originalRecord?.editedBy && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-right text-xs text-blue-800">
                    <p>آخر تعديل: {originalRecord.editedBy} - {originalRecord.editedAt}</p>
                    {originalRecord.editReason && <p className="mt-1">السبب: {originalRecord.editReason}</p>}
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                <button
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="rounded-lg border border-gray-300 px-6 py-2.5 text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || (requiresReason && !reason.trim())}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      <span>حفظ التعديل</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
