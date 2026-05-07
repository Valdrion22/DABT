'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Clock, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

interface SessionDeadlineWarningProps {
  sessionId: string;
  recordingDeadlineAt: string | null;
  status: 'open' | 'finalized' | 'cancelled';
  isAutoCancelled?: boolean;
  cancellationReason?: string | null;
}

export function SessionDeadlineWarning({
  sessionId,
  recordingDeadlineAt,
  status,
  isAutoCancelled,
  cancellationReason,
}: SessionDeadlineWarningProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    if (!recordingDeadlineAt || status !== 'open') return;

    const updateTimer = () => {
      const deadline = new Date(recordingDeadlineAt);
      const now = new Date();
      const diff = deadline.getTime() - now.getTime();

      if (diff <= 0) {
        setIsOverdue(true);
        setTimeRemaining('انتهى الوقت');
      } else {
        setIsOverdue(false);
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [recordingDeadlineAt, status]);

  // Show cancellation message if session was auto-cancelled
  if (status === 'cancelled' && isAutoCancelled) {
    return (
      <Alert variant="destructive" className="mb-4">
        <XCircle className="h-4 w-4" />
        <AlertTitle className="text-lg font-bold">غياب حصتك ملغي</AlertTitle>
        <AlertDescription className="text-base">
          {cancellationReason || 'لم يتم تسجيل الحضور خلال 10 دقائق من انتهاء الحصة'}
        </AlertDescription>
      </Alert>
    );
  }

  // Show deadline warning for open sessions
  if (status === 'open' && recordingDeadlineAt) {
    const deadline = new Date(recordingDeadlineAt);
    const now = new Date();
    const minutesRemaining = Math.floor((deadline.getTime() - now.getTime()) / 60000);

    // Show urgent warning if less than 5 minutes remaining
    if (minutesRemaining <= 5 && minutesRemaining > 0) {
      return (
        <Alert variant="destructive" className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle className="text-lg font-bold">تنبيه: الوقت ينفد!</AlertTitle>
          <AlertDescription className="text-base">
            <div className="flex items-center gap-2 mt-2">
              <Clock className="h-5 w-5" />
              <span className="font-mono text-xl font-bold">{timeRemaining}</span>
            </div>
            <p className="mt-2">
              يجب تسجيل الحضور قبل انتهاء المهلة وإلا سيتم إلغاء حضور الحصة تلقائياً
            </p>
          </AlertDescription>
        </Alert>
      );
    }

    // Show info for remaining time
    if (minutesRemaining > 5) {
      return (
        <Alert className="mb-4 border-blue-200 bg-blue-50">
          <Clock className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-900">وقت تسجيل الحضور</AlertTitle>
          <AlertDescription className="text-blue-800">
            <div className="flex items-center gap-2 mt-1">
              <span>الوقت المتبقي:</span>
              <span className="font-mono font-bold">{timeRemaining}</span>
            </div>
            <p className="text-sm mt-1">
              يجب إنهاء تسجيل الحضور خلال 10 دقائق من انتهاء الحصة
            </p>
          </AlertDescription>
        </Alert>
      );
    }

    // Show overdue warning
    if (isOverdue) {
      return (
        <Alert variant="destructive" className="mb-4">
          <XCircle className="h-4 w-4" />
          <AlertTitle className="text-lg font-bold">انتهى وقت التسجيل</AlertTitle>
          <AlertDescription className="text-base">
            انتهت مهلة تسجيل الحضور. سيتم إلغاء حضور الحصة تلقائياً.
          </AlertDescription>
        </Alert>
      );
    }
  }

  return null;
}
