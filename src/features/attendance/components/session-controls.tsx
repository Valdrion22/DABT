'use client';

import { Button } from '@/components/ui/button';
import { useAttendanceSession } from '../hooks/use-attendance-session';

interface SessionControlsProps {
  grade: string;
  section: string;
  periodNumber: number;
  subject?: string;
  room?: string;
  teacherId: string;
  schoolId: string;
  onSessionStart?: () => void;
  onSessionEnd?: () => void;
}

export function SessionControls({
  grade,
  section,
  periodNumber,
  subject,
  room,
  teacherId,
  schoolId,
  onSessionStart,
  onSessionEnd,
}: SessionControlsProps) {
  const { session, startSession, closeSession, isSyncing } =
    useAttendanceSession();

  const handleStart = () => {
    startSession({
      grade,
      section,
      periodNumber,
      subject,
      room,
      teacherId,
      schoolId,
    });
    onSessionStart?.();
  };

  const handleEnd = async () => {
    await closeSession();
    onSessionEnd?.();
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-lg border">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">بدء جلسة الحضور</h3>
          <p className="text-sm text-gray-600 mb-4">
            الصف {grade}-{section} • الحصة {periodNumber}
          </p>
        </div>
        <Button onClick={handleStart} size="lg" className="w-full max-w-xs">
          بدء الحضور
        </Button>
      </div>
    );
  }

  const duration = Math.floor(
    (Date.now() - session.startTime.getTime()) / 1000 / 60
  );

  return (
    <div className="flex flex-col gap-4 p-6 bg-white rounded-lg border">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">جلسة نشطة</h3>
          <p className="text-sm text-gray-600">
            الصف {session.grade}-{session.section} • الحصة{' '}
            {session.periodNumber}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">
            {session.scannedStudents.length}
          </div>
          <div className="text-xs text-gray-600">طالب</div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span>المدة: {duration} دقيقة</span>
        {session.status === 'syncing' && (
          <span className="text-blue-600">• جاري المزامنة...</span>
        )}
        {session.status === 'sync_failed' && (
          <span className="text-red-600">• فشلت المزامنة</span>
        )}
      </div>

      <Button
        onClick={handleEnd}
        variant="outline"
        disabled={isSyncing}
        className="w-full"
      >
        {isSyncing ? 'جاري المزامنة...' : 'إنهاء الجلسة'}
      </Button>
    </div>
  );
}
