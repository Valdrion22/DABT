'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertCircle, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditPeriodModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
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
  } | null;
  schoolId: string;
  date: string;
}

interface EditPayload {
  recordId?: string;
  studentId: string;
  schoolId: string;
  date: string;
  periodId: number;
  periodNumber: number;
  newStatus: string;
  reason: string;
  notes?: string;
}

async function editPeriodAttendance(payload: EditPayload) {
  const res = await fetch('/api/attendance/edit-period', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update attendance');
  }

  return res.json();
}

export function EditPeriodModal({
  isOpen,
  onClose,
  data,
  schoolId,
  date,
}: EditPeriodModalProps) {
  const [newStatus, setNewStatus] = useState<string>('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: editPeriodAttendance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['period-grid'] });
      onClose();
      resetForm();
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const resetForm = () => {
    setNewStatus('');
    setReason('');
    setNotes('');
    setError('');
  };

  const handleClose = () => {
    if (!mutation.isPending) {
      onClose();
      resetForm();
    }
  };

  const handleSubmit = () => {
    if (!data) return;

    // Validate
    if (!newStatus) {
      setError('يرجى اختيار الحالة الجديدة');
      return;
    }

    // Require reason if changing to/from excused
    const requiresReason =
      (newStatus === 'excused_absent' && data.currentStatus !== 'excused_absent') ||
      (data.currentStatus === 'excused_absent' && newStatus !== 'excused_absent') ||
      (newStatus === 'present' && data.currentStatus !== 'present');

    if (requiresReason && !reason.trim()) {
      setError('السبب مطلوب عند تغيير حالة العذر');
      return;
    }

    setError('');

    mutation.mutate({
      recordId: data.recordId,
      studentId: data.studentId,
      schoolId,
      date,
      periodId: data.periodId,
      periodNumber: data.periodNumber,
      newStatus,
      reason: reason.trim(),
      notes: notes.trim() || undefined,
    });
  };

  if (!data) return null;

  const statusOptions = [
    {
      value: 'present',
      label: 'حاضر',
      labelEn: 'Present',
      icon: Check,
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-600',
    },
    {
      value: 'excused_absent',
      label: 'غائب بعذر',
      labelEn: 'Excused Absence',
      icon: AlertCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-600',
    },
    {
      value: 'unexcused_absent',
      label: 'غائب بدون عذر',
      labelEn: 'Unexcused Absence',
      icon: X,
      color: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-600',
    },
  ];

  const currentStatusLabel =
    statusOptions.find((s) => s.value === data.currentStatus)?.label || data.currentStatus;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle>تعديل حضور الحصة</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Student Info */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="text-sm space-y-1">
              <div className="font-semibold">{data.studentName}</div>
              <div className="text-muted-foreground">
                الحصة {data.periodNumber} - {data.periodName}
              </div>
              <div className="text-muted-foreground">
                التاريخ: {new Date(date).toLocaleDateString('ar')}
              </div>
            </div>
          </div>

          {/* Current Status */}
          <div>
            <Label className="text-sm text-muted-foreground">الحالة الحالية</Label>
            <div className="mt-1 text-base font-medium">{currentStatusLabel}</div>
            {data.badges.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {data.badges.map((badge) => (
                  <span
                    key={badge}
                    className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded"
                  >
                    {getBadgeLabel(badge)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* New Status Selection */}
          <div>
            <Label className="text-sm font-semibold">الحالة الجديدة *</Label>
            <RadioGroup value={newStatus} onValueChange={setNewStatus} className="mt-2 space-y-2">
              {statusOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <div
                    key={option.value}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all',
                      newStatus === option.value
                        ? `${option.bg} ${option.border}`
                        : 'border-transparent bg-muted/50 hover:bg-muted'
                    )}
                    onClick={() => setNewStatus(option.value)}
                  >
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Icon className={cn('h-5 w-5', option.color)} />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-muted-foreground">{option.labelEn}</div>
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </div>

          {/* Reason */}
          <div>
            <Label htmlFor="reason" className="text-sm font-semibold">
              السبب *
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="اكتب سبب التعديل..."
              className="mt-1 resize-none"
              rows={3}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              السبب مطلوب عند تغيير حالة العذر أو تحويل الغياب إلى حضور
            </p>
          </div>

          {/* Notes (Optional) */}
          <div>
            <Label htmlFor="notes" className="text-sm">
              ملاحظات إضافية (اختياري)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي ملاحظات إضافية..."
              className="mt-1 resize-none"
              rows={2}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={mutation.isPending}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit} disabled={mutation.isPending}>
            {mutation.isPending ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function getBadgeLabel(badge: string): string {
  const labels: Record<string, string> = {
    needs_review: 'يحتاج مراجعة',
    late: 'متأخر',
    authorized_exit: 'خارج بإذن',
    teacher_pickup: 'تم أخذه بواسطة معلم',
    health_card: 'بطاقة صحية',
    not_returned: 'لم يعد',
    late_return: 'تأخر في العودة',
  };
  return labels[badge] || badge;
}
