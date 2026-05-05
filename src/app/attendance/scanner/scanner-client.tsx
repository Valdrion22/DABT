'use client';

/**
 * Premium QR Attendance Scanner - Client Component
 * Mobile-first scanner experience for live classroom attendance.
 */

import { useState, useEffect, useCallback, useRef, useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  List,
  ArrowLeft,
  Scan,
  UserCheck,
  UserX,
  ChevronRight,
  Camera,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Radio,
  CircleDot,
  RotateCcw,
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
  photo_url?: string;
  student_id_number?: string;
}

interface AttendanceRecord {
  scannedAt: string;
  status: string;
}

interface AttendanceScannerClientProps {
  sessionId: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  grade: string;
  section: string;
  subject?: string;
  period?: number;
  students: Student[];
  initialAttendance: Record<number, AttendanceRecord>;
}

type ScanResult = 'success' | 'duplicate' | 'invalid_qr' | 'card_not_found' | 'card_inactive' | 'wrong_class' | 'error';

interface LastScanState {
  result: ScanResult;
  message: string;
  student?: Student;
  timestamp: number;
}

const resultTone: Record<ScanResult, string> = {
  success: 'border-emerald-300/80 bg-emerald-400/20 text-emerald-50',
  duplicate: 'border-amber-300/80 bg-amber-400/20 text-amber-50',
  invalid_qr: 'border-rose-300/80 bg-rose-400/20 text-rose-50',
  card_not_found: 'border-rose-300/80 bg-rose-400/20 text-rose-50',
  card_inactive: 'border-rose-300/80 bg-rose-400/20 text-rose-50',
  wrong_class: 'border-rose-300/80 bg-rose-400/20 text-rose-50',
  error: 'border-rose-300/80 bg-rose-400/20 text-rose-50',
};

function getInitials(student?: Student | null) {
  if (!student) return 'د';
  return (student.full_name_ar || student.full_name_en || 'د').trim().charAt(0);
}

function getStudentName(student: Student) {
  return student.full_name_ar || student.full_name_en || `Student ${student.id}`;
}

export function AttendanceScannerClient({
  sessionId,
  teacherId,
  teacherName,
  grade,
  section,
  subject,
  period,
  students,
  initialAttendance,
}: AttendanceScannerClientProps) {
  const router = useRouter();
  const [attendance, setAttendance] = useState<Record<number, AttendanceRecord>>(initialAttendance);
  const [scanning, setScanning] = useState(false);
  const [showList, setShowList] = useState(false);
  const [targetStudent, setTargetStudent] = useState<Student | null>(null);
  const [lastScan, setLastScan] = useState<LastScanState | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [showConfirmEnd, setShowConfirmEnd] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanTimeRef = useRef<number>(0);
  const scanCooldown = 1500;
  const sheetDragStartY = useRef<number>(0);
  const sheetDragCurrentY = useRef<number>(0);

  const presentCount = Object.keys(attendance).length;
  const totalCount = students.length;
  const absentCount = Math.max(totalCount - presentCount, 0);
  const completion = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;
  const canFinish = presentCount > 0;

  const presentStudents = useMemo(() => students.filter((student) => attendance[student.id]), [students, attendance]);
  const absentStudents = useMemo(() => students.filter((student) => !attendance[student.id]), [students, attendance]);

  // Performance: Throttle camera frame processing
  const throttledScanRef = useRef<number>(0);

  // Accessibility: Announce scan results to screen readers
  const [announcement, setAnnouncement] = useState<string>('');

  // Performance: Reduce motion for users who prefer it
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Prevent accidental navigation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (presentCount > 0 && !showConfirmEnd) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [presentCount, showConfirmEnd]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Escape to close sheets
      if (e.key === 'Escape') {
        if (showConfirmEnd) {
          setShowConfirmEnd(false);
        } else if (showList) {
          setShowList(false);
        } else if (targetStudent) {
          cancelTargetedScan();
        }
      }
      // Space to toggle scanning
      if (e.key === ' ' && !showList && !showConfirmEnd && !targetStudent) {
        e.preventDefault();
        if (scanning) {
          stopScanning();
        } else {
          startScanning();
        }
      }
      // L to toggle list
      if (e.key === 'l' && !showConfirmEnd) {
        setShowList((prev) => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [scanning, showList, showConfirmEnd, targetStudent]);

  const stopScanner = useCallback(async () => {
    if (!scannerRef.current) return;

    try {
      if (scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }
      scannerRef.current.clear();
    } catch (error) {
      console.error('Scanner stop error:', error);
    } finally {
      scannerRef.current = null;
    }
  }, []);

  const handleScanSuccess = useCallback(async (decodedText: string) => {
    const now = Date.now();
    if (now - lastScanTimeRef.current < scanCooldown || processing) return;

    lastScanTimeRef.current = now;
    setProcessing(true);

    try {
      const response = await fetch('/api/attendance/scan-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: decodedText,
          sessionId,
          teacherId,
        }),
      });

      const data = await response.json();

      if (data.ok && data.result === 'success' && data.student) {
        // Haptic feedback on success
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([30, 50, 30]);
        }

        setAttendance((prev) => ({
          ...prev,
          [data.student.id]: {
            scannedAt: data.record.scannedAt,
            status: 'present',
          },
        }));

        const studentName = data.student.full_name_ar || data.student.full_name_en || 'الطالب';
        setLastScan({
          result: 'success',
          message: 'تم تسجيل الحضور بنجاح',
          student: students.find((student) => student.id === data.student.id),
          timestamp: Date.now(),
        });

        // Accessibility: Announce to screen readers
        setAnnouncement(`تم تسجيل حضور ${studentName} بنجاح`);

        if (targetStudent && data.student.id === targetStudent.id) {
          setTimeout(() => {
            setTargetStudent(null);
            setShowList(true);
          }, 1400);
        }
      } else if (data.result === 'duplicate') {
        // Short vibration for duplicate
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(50);
        }

        const studentName = data.student ? (data.student.full_name_ar || data.student.full_name_en || 'الطالب') : 'الطالب';
        setLastScan({
          result: 'duplicate',
          message: 'تم تسجيل حضور هذا الطالب مسبقا',
          student: data.student ? students.find((student) => student.id === data.student.id) : undefined,
          timestamp: Date.now(),
        });

        // Accessibility: Announce to screen readers
        setAnnouncement(`تنبيه: تم تسجيل حضور ${studentName} مسبقا`);
      } else if (data.result === 'wrong_class') {
        // Error vibration
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([50, 30, 50]);
        }

        setLastScan({
          result: 'wrong_class',
          message: 'هذا الطالب ليس من هذا الصف',
          timestamp: Date.now(),
        });

        // Accessibility: Announce to screen readers
        setAnnouncement('خطأ: هذا الطالب ليس من هذا الصف');
      } else {
        // Error vibration
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([50, 30, 50]);
        }

        setLastScan({
          result: data.result || 'error',
          message: data.message || 'فشل في المسح',
          timestamp: Date.now(),
        });

        // Accessibility: Announce to screen readers
        setAnnouncement(`خطأ: ${data.message || 'فشل في المسح'}`);
      }
    } catch (error) {
      console.error('Scan processing error:', error);
      setLastScan({
        result: 'error',
        message: 'خطأ في الاتصال',
        timestamp: Date.now(),
      });

      // Accessibility: Announce to screen readers
      setAnnouncement('خطأ: فشل الاتصال بالخادم');
    } finally {
      setProcessing(false);
    }
  }, [processing, sessionId, students, targetStudent, teacherId]);

  const handleScanError = useCallback(() => {
    // html5-qrcode emits frequent "no code found" messages while the camera is live.
  }, []);

  useEffect(() => {
    if (!scanning) {
      stopScanner();
      return;
    }

    const initScanner = async () => {
      try {
        await stopScanner();

        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        const qrSize = Math.min(320, Math.max(220, Math.floor(window.innerWidth * 0.68)));

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 12,
            qrbox: { width: qrSize, height: qrSize },
            aspectRatio: 1.0,
            disableFlip: false,
          },
          handleScanSuccess,
          handleScanError,
        );

        setCameraError(null);
      } catch (error) {
        console.error('Scanner init error:', error);
        setCameraError('فشل في تشغيل الكاميرا. تأكد من منح إذن الكاميرا.');
      }
    };

    initScanner();

    return () => {
      stopScanner();
    };
  }, [handleScanError, handleScanSuccess, scanning, stopScanner]);

  useEffect(() => {
    if (!lastScan) return;
    const timeout = window.setTimeout(() => setLastScan(null), 3400);
    return () => window.clearTimeout(timeout);
  }, [lastScan]);

  const startScanning = () => {
    setScanning(true);
    setShowList(false);
    setLastScan(null);
  };

  const stopScanning = () => {
    setScanning(false);
  };

  const openTargetedScan = (student: Student) => {
    setTargetStudent(student);
    setShowList(false);
    setScanning(true);
    setLastScan(null);
  };

  const cancelTargetedScan = () => {
    setTargetStudent(null);
    setShowList(true);
    setScanning(false);
  };

  const openConfirmEnd = () => {
    // Only allow ending if at least one student has been scanned
    if (presentCount === 0) {
      setLastScan({
        result: 'error',
        message: 'امسح طالبًا واحدًا على الأقل أولًا',
        timestamp: Date.now(),
      });
      return;
    }
    setShowConfirmEnd(true);
  };

  const finishSession = async () => {
    setShowConfirmEnd(false);

    try {
      const response = await fetch('/api/attendance/close-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });

      if (response.ok) {
        router.push('/dashboard/attendance');
      }
    } catch (error) {
      console.error('Failed to close session:', error);
    }
  };

  return (
    <div
      className="fixed inset-0 isolate overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-950 antialiased"
      dir="rtl"
      style={{ fontFamily: 'var(--font-arabic), var(--font-latin), system-ui, sans-serif' }}
      role="main"
      aria-label="ماسح الحضور"
    >
      {/* Screen reader announcements */}
      <div 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      {/* Skip to main content link for keyboard users */}
      <a
        href="#scanner-viewport"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-2xl focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300"
      >
        الانتقال إلى الماسح
      </a>

      {/* Ambient background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.06),transparent_50%)]" aria-hidden="true" />

      {/* Compact Header */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)]">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <button
            onClick={() => router.back()}
            className="grid size-10 place-items-center rounded-full bg-slate-200 text-slate-700 backdrop-blur-xl transition hover:bg-slate-300 active:scale-95"
            aria-label="العودة"
          >
            <ArrowLeft className="size-5" />
          </button>
          
          <div className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 shadow-sm backdrop-blur-xl">
            <QrCode className="size-4 text-slate-700" />
            <span className="text-sm font-bold text-slate-900">
              {grade}-{section}
            </span>
            <div className="h-4 w-px bg-slate-300" />
            <span className="font-mono text-sm font-bold text-emerald-600">
              {presentCount}/{totalCount}
            </span>
            {!isOnline && (
              <>
                <div className="h-4 w-px bg-slate-300" />
                <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                  <AlertTriangle className="size-3" />
                  غير متصل
                </span>
              </>
            )}
          </div>

          <div className="size-10" /> {/* Spacer for balance */}
        </div>
      </header>

      {/* Main Scanner Viewport - Reduced Height */}
      <main className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+68px)] bottom-[calc(env(safe-area-inset-bottom)+120px)] px-4">
        <div className="mx-auto h-full max-w-2xl overflow-hidden rounded-[32px] border border-slate-200 bg-white p-3 shadow-xl backdrop-blur-2xl">
          <ScannerView
            scanning={scanning}
            targetStudent={targetStudent}
            lastScan={lastScan}
            cameraError={cameraError}
            processing={processing}
            presentCount={presentCount}
            totalCount={totalCount}
            completion={completion}
            onStartScanning={startScanning}
            onStopScanning={stopScanning}
            onCancelTargeted={cancelTargetedScan}
          />
        </div>
      </main>

      {/* Floating Glassmorphic Dock Bar */}
      <nav 
        className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 pointer-events-none"
        role="navigation"
        aria-label="أدوات الماسح"
      >
        <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-[28px] border border-slate-300 bg-white p-2 shadow-xl backdrop-blur-2xl pointer-events-auto">
          {/* Student List Button - 80% */}
          <button
            onClick={() => setShowList((value) => !value)}
            className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-[20px] text-sm font-black transition active:scale-95 ${
              showList
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
            }`}
            aria-label={`${showList ? 'إخفاء' : 'عرض'} قائمة الطلاب`}
            aria-expanded={showList}
          >
            <List className="size-5" />
            <span>القائمة</span>
            {presentCount > 0 && (
              <span 
                className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black text-white"
                aria-label={`${presentCount} طالب حاضر`}
              >
                {presentCount}
              </span>
            )}
          </button>

          {/* Done Button - 20% */}
          <button
            onClick={openConfirmEnd}
            disabled={!canFinish}
            className={`grid h-14 w-20 shrink-0 place-items-center rounded-[20px] text-xs font-black transition ${
              canFinish
                ? 'bg-emerald-500 text-white shadow-lg hover:bg-emerald-600 active:scale-95'
                : 'cursor-not-allowed bg-white/5 text-white/30'
            }`}
            aria-label={canFinish ? 'إنهاء جلسة الحضور' : 'امسح طالبًا واحدًا على الأقل أولًا'}
            aria-disabled={!canFinish}
          >
            <CheckCircle2 className="mb-1 size-6" />
            إنهاء
          </button>
        </div>
      </nav>

      {/* Student List Bottom Sheet */}
      <StudentListBottomSheet
        isOpen={showList}
        presentStudents={presentStudents}
        absentStudents={absentStudents}
        onClose={() => setShowList(false)}
        onScanStudent={openTargetedScan}
        onStartScanning={startScanning}
      />

      {/* End Session Confirmation Bottom Sheet */}
      <ConfirmEndSessionModal
        isOpen={showConfirmEnd}
        presentCount={presentCount}
        totalCount={totalCount}
        absentCount={absentCount}
        onConfirm={finishSession}
        onCancel={() => setShowConfirmEnd(false)}
      />
    </div>
  );
}

function Avatar({ student, className = '' }: { student: Student; className?: string }) {
  return (
    <div className={`grid size-12 shrink-0 place-items-center rounded-[18px] text-base font-black ${className}`}>
      {student.photo_url ? (
        <img src={student.photo_url} alt="" className="h-full w-full rounded-[18px] object-cover" />
      ) : (
        getInitials(student)
      )}
    </div>
  );
}

function ScannerView({
  scanning,
  targetStudent,
  lastScan,
  cameraError,
  processing,
  presentCount,
  totalCount,
  completion,
  onStartScanning,
  onStopScanning,
  onCancelTargeted,
}: {
  scanning: boolean;
  targetStudent: Student | null;
  lastScan: LastScanState | null;
  cameraError: string | null;
  processing: boolean;
  presentCount: number;
  totalCount: number;
  completion: number;
  onStartScanning: () => void;
  onStopScanning: () => void;
  onCancelTargeted: () => void;
}) {
  const [cameraLoading, setCameraLoading] = useState(false);

  // Auto-start scanning on mount
  useEffect(() => {
    if (!scanning && !cameraError) {
      onStartScanning();
    }
  }, []); // Only run once on mount

  useEffect(() => {
    if (scanning && !cameraError) {
      setCameraLoading(true);
      const timeout = setTimeout(() => setCameraLoading(false), 2000);
      return () => clearTimeout(timeout);
    }
  }, [scanning, cameraError]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="flex h-full flex-col"
    >
      {/* Target Student Banner */}
      <AnimatePresence>
        {targetStudent && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="mb-3 flex items-center gap-3 rounded-[20px] border border-amber-300/40 bg-amber-400/20 p-3 backdrop-blur-xl"
            role="alert"
            aria-live="polite"
          >
            <Avatar student={targetStudent} className="size-10 bg-amber-400 text-zinc-950" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-amber-900">امسح بطاقة هذا الطالب فقط</p>
              <p className="truncate text-sm font-black text-amber-950">{getStudentName(targetStudent)}</p>
            </div>
            <button
              onClick={onCancelTargeted}
              className="grid size-8 place-items-center rounded-full bg-amber-900/20 text-amber-900 transition hover:bg-amber-900/30 active:scale-90"
              aria-label="إلغاء المسح المحدد"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scanner Frame */}
      <div className="relative flex-1 overflow-hidden rounded-[20px] border border-slate-200 bg-slate-50 shadow-inner">
        {/* Progress HUD */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between rounded-full border border-slate-300 bg-white/95 px-4 py-2 text-slate-900 shadow-lg backdrop-blur-2xl"
          >
            <div className="flex items-center gap-2 text-xs font-black">
              <motion.span 
                className={`size-2 rounded-full ${scanning ? 'bg-emerald-500' : 'bg-slate-400'}`}
                animate={scanning ? {
                  boxShadow: [
                    '0 0 0 0 rgba(16, 185, 129, 0.7)',
                    '0 0 0 8px rgba(16, 185, 129, 0)',
                  ],
                } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              {presentCount}/{totalCount}
            </div>
            <motion.div 
              className="font-mono text-sm font-black"
              key={completion}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 15 }}
            >
              {completion}%
            </motion.div>
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-600">
              <Scan className="size-4" />
              QR
            </div>
          </motion.div>
        </div>

        {/* Camera or Empty State */}
        {scanning ? (
          <>
            <div id="qr-reader" className="h-full w-full [&_video]:!h-full [&_video]:!w-full [&_video]:!object-cover" />
            {cameraLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 grid place-items-center bg-white/90 backdrop-blur-sm"
              >
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="mx-auto mb-3 grid size-16 place-items-center rounded-3xl bg-blue-600 text-white shadow-2xl"
                  >
                    <Camera className="size-7" />
                  </motion.div>
                  <p className="text-sm font-bold text-slate-900">جاري تشغيل الكاميرا...</p>
                </div>
              </motion.div>
            )}
            <ScannerOverlay processing={processing} />
          </>
        ) : cameraError ? (
          <EmptyScannerState
            icon={<AlertTriangle className="size-10" />}
            title="خطأ في الكاميرا"
            subtitle={cameraError}
            actionLabel="حاول مرة أخرى"
            onAction={onStartScanning}
            danger
          />
        ) : (
          <EmptyScannerState
            icon={<Camera className="size-10" />}
            title="جاهز للمسح"
            subtitle="وجه الكاميرا نحو رمز QR على البطاقة"
            actionLabel="ابدأ المسح"
            onAction={onStartScanning}
          />
        )}

        {/* Scan Result Toast */}
        <AnimatePresence>
          {lastScan && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className={`absolute inset-x-3 bottom-3 z-30 rounded-[20px] border p-3 shadow-2xl backdrop-blur-xl ${resultTone[lastScan.result]}`}
              role="alert"
              aria-live="assertive"
            >
              <div className="flex items-center gap-3">
                <motion.div 
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-zinc-950"
                >
                  {lastScan.result === 'success' ? (
                    <CheckCircle2 className="size-5 text-emerald-600" />
                  ) : lastScan.result === 'duplicate' ? (
                    <AlertCircle className="size-5 text-amber-600" />
                  ) : (
                    <XCircle className="size-5 text-rose-600" />
                  )}
                </motion.div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{lastScan.message}</p>
                  {lastScan.student && <p className="truncate text-xs opacity-80">{getStudentName(lastScan.student)}</p>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function DotMatrix() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.16]"
      style={{
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.95) 1px, transparent 1.5px)',
        backgroundSize: '18px 18px',
      }}
    />
  );
}

function ScannerOverlay({ processing }: { processing: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,transparent_50%,rgba(0,0,0,0.58)_78%)]" />
      <div className="absolute inset-8 rounded-[26px] border border-white/20" />
      
      {/* Corner brackets with glow */}
      <motion.div
        className="absolute left-8 top-8 size-14 rounded-tl-[22px] border-l-4 border-t-4 border-emerald-300"
        animate={{
          boxShadow: [
            '0 0 0 rgba(52, 211, 153, 0)',
            '0 0 20px rgba(52, 211, 153, 0.6)',
            '0 0 0 rgba(52, 211, 153, 0)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-8 top-8 size-14 rounded-tr-[22px] border-r-4 border-t-4 border-emerald-300"
        animate={{
          boxShadow: [
            '0 0 0 rgba(52, 211, 153, 0)',
            '0 0 20px rgba(52, 211, 153, 0.6)',
            '0 0 0 rgba(52, 211, 153, 0)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      />
      <motion.div
        className="absolute bottom-8 left-8 size-14 rounded-bl-[22px] border-b-4 border-l-4 border-emerald-300"
        animate={{
          boxShadow: [
            '0 0 0 rgba(52, 211, 153, 0)',
            '0 0 20px rgba(52, 211, 153, 0.6)',
            '0 0 0 rgba(52, 211, 153, 0)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
      <motion.div
        className="absolute bottom-8 right-8 size-14 rounded-br-[22px] border-b-4 border-r-4 border-emerald-300"
        animate={{
          boxShadow: [
            '0 0 0 rgba(52, 211, 153, 0)',
            '0 0 20px rgba(52, 211, 153, 0.6)',
            '0 0 0 rgba(52, 211, 153, 0)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />
      
      {/* Animated scanning line */}
      <motion.div
        className="absolute left-10 right-10 h-1 rounded-full bg-[linear-gradient(90deg,transparent,#34d399,#a78bfa,transparent)] shadow-[0_0_28px_rgba(52,211,153,0.8)]"
        animate={{ top: ['18%', '82%', '18%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      
      {/* Processing overlay */}
      {processing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 grid place-items-center bg-white/90 backdrop-blur-sm"
        >
          <div className="grid size-16 place-items-center rounded-3xl bg-blue-600 text-white shadow-2xl">
            <RotateCcw className="size-7 animate-spin" />
          </div>
        </motion.div>
      )}
    </div>
  );
}

function EmptyScannerState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  danger = false,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
  danger?: boolean;
}) {
  return (
    <div className="absolute inset-0 grid place-items-center p-6 text-center text-slate-900">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-xs"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}
          className={`mx-auto grid size-20 place-items-center rounded-[28px] ${
            danger ? 'bg-rose-500 text-white shadow-[0_6px_0_#be123c]' : 'bg-blue-600 text-white shadow-[0_6px_0_#1d4ed8]'
          }`}
        >
          {icon}
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-2xl font-black text-slate-900"
        >
          {title}
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-2 text-sm font-medium leading-6 text-slate-600"
        >
          {subtitle}
        </motion.p>
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-black text-white shadow-[0_6px_0_#047857] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
        >
          <Scan className="size-5" />
          {actionLabel}
        </motion.button>
      </motion.div>
    </div>
  );
}

/**
 * StudentListBottomSheet - Apple-style bottom sheet overlay
 * Slides up from the bottom, overlaying the scanner viewport
 */
function StudentListBottomSheet({
  isOpen,
  presentStudents,
  absentStudents,
  onClose,
  onScanStudent,
  onStartScanning,
}: {
  isOpen: boolean;
  presentStudents: Student[];
  absentStudents: Student[];
  onClose: () => void;
  onScanStudent: (student: Student) => void;
  onStartScanning: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'present' | 'absent'>('all');

  const filteredPresentStudents = useMemo(() => {
    if (!searchQuery) return presentStudents;
    const query = searchQuery.toLowerCase();
    return presentStudents.filter(
      (s) =>
        s.full_name_ar?.toLowerCase().includes(query) ||
        s.full_name_en?.toLowerCase().includes(query) ||
        s.student_id_number?.toLowerCase().includes(query)
    );
  }, [presentStudents, searchQuery]);

  const filteredAbsentStudents = useMemo(() => {
    if (!searchQuery) return absentStudents;
    const query = searchQuery.toLowerCase();
    return absentStudents.filter(
      (s) =>
        s.full_name_ar?.toLowerCase().includes(query) ||
        s.full_name_en?.toLowerCase().includes(query) ||
        s.student_id_number?.toLowerCase().includes(query)
    );
  }, [absentStudents, searchQuery]);

  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when sheet is open
      document.body.style.overflow = 'hidden';
      // Reset search when opening
      setSearchQuery('');
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Bottom Sheet */}
          <motion.div
            key="sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[70] flex max-h-[85vh] flex-col overflow-hidden rounded-t-[32px] border-t border-white/80 bg-white shadow-[0_-32px_96px_rgba(0,0,0,0.4)]"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة الطلاب"
          >
            {/* Drag Handle */}
            <div className="flex shrink-0 items-center justify-center py-3">
              <div className="h-1.5 w-12 rounded-full bg-zinc-300" aria-hidden="true" />
            </div>

            {/* Stats Header */}
            <div className="shrink-0 border-b border-zinc-100 px-5 pb-4">
              <div className="grid grid-cols-2 gap-3">
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="rounded-2xl bg-emerald-50 p-3 text-center cursor-pointer"
                  onClick={() => setActiveTab('present')}
                >
                  <div className="text-2xl font-black text-emerald-600">{presentStudents.length}</div>
                  <div className="mt-1 text-xs font-bold text-emerald-700">حاضر</div>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="rounded-2xl bg-zinc-100 p-3 text-center cursor-pointer"
                  onClick={() => setActiveTab('absent')}
                >
                  <div className="text-2xl font-black text-zinc-950">{absentStudents.length}</div>
                  <div className="mt-1 text-xs font-bold text-zinc-600">متبقي</div>
                </motion.div>
              </div>

              {/* Search Bar */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-3"
              >
                <div className="relative">
                  <input
                    type="search"
                    placeholder="ابحث عن طالب..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 pr-10 text-sm font-semibold text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    aria-label="البحث عن طالب"
                  />
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
                    <Scan className="size-4" />
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                      aria-label="مسح البحث"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Scrollable Student Lists */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Present Students */}
              {(activeTab === 'all' || activeTab === 'present') && filteredPresentStudents.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-zinc-100 p-4"
                >
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-zinc-950">
                    <CheckCircle2 className="size-4 text-emerald-500" />
                    الطلاب الحاضرون ({filteredPresentStudents.length})
                  </h3>
                  <div className="space-y-2">
                    {filteredPresentStudents.map((student, index) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3"
                      >
                        <Avatar student={student} className="bg-emerald-100 text-emerald-700" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-black text-zinc-950">{getStudentName(student)}</p>
                          <p className="truncate text-xs font-semibold text-zinc-500">
                            {student.student_id_number || `#${student.id}`}
                          </p>
                        </div>
                        <CheckCircle2 className="size-5 shrink-0 text-emerald-500" aria-label="حاضر" />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Absent Students */}
              {(activeTab === 'all' || activeTab === 'absent') && filteredAbsentStudents.length > 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 pb-[calc(env(safe-area-inset-bottom)+80px)]"
                >
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-zinc-950">
                    <UserX className="size-4 text-zinc-400" />
                    الطلاب المتبقون ({filteredAbsentStudents.length})
                  </h3>
                  <div className="space-y-2">
                    {filteredAbsentStudents.map((student, index) => (
                      <motion.button
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          onScanStudent(student);
                          onClose();
                        }}
                        className="flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3 text-right transition hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md"
                      >
                        <Avatar student={student} className="bg-zinc-100 text-zinc-950" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-black text-zinc-950">{getStudentName(student)}</p>
                          <p className="truncate text-xs font-semibold text-zinc-500">
                            {student.student_id_number || `#${student.id}`}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 text-xs font-black text-emerald-600">
                          مسح
                          <ChevronRight className="size-4 rotate-180" />
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (activeTab === 'absent' || searchQuery) && filteredAbsentStudents.length === 0 ? (
                <div className="grid place-items-center p-8 pb-[calc(env(safe-area-inset-bottom)+80px)] text-center">
                  <div>
                    <div className="mx-auto mb-4 grid size-16 place-items-center rounded-[22px] bg-emerald-100 text-emerald-600">
                      <Sparkles className="size-8" />
                    </div>
                    <p className="text-base font-black text-zinc-900">
                      {searchQuery ? 'لا توجد نتائج' : 'تم تسجيل حضور جميع الطلاب!'}
                    </p>
                    <p className="mt-2 text-sm font-medium text-zinc-500">
                      {searchQuery ? 'جرب البحث بكلمات مختلفة' : 'جلسة الحضور مكتملة بنجاح'}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Empty State for No Scans */}
              {presentStudents.length === 0 && absentStudents.length > 0 && !searchQuery && (
                <div className="grid place-items-center p-8 pb-[calc(env(safe-area-inset-bottom)+80px)] text-center">
                  <div>
                    <div className="mx-auto mb-4 grid size-16 place-items-center rounded-[22px] bg-zinc-100 text-zinc-400">
                      <UserCheck className="size-8" />
                    </div>
                    <p className="text-base font-black text-zinc-900">لا يوجد طلاب حاضرون بعد</p>
                    <p className="mt-2 text-sm font-medium text-zinc-500">ابدأ بمسح بطاقات الطلاب لتسجيل الحضور</p>
                    <button
                      onClick={() => {
                        onStartScanning();
                        onClose();
                      }}
                      className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:bg-emerald-600 active:scale-[0.98]"
                    >
                      <Scan className="size-4" />
                      ابدأ المسح
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * ConfirmEndSessionModal - Custom confirmation bottom sheet
 * Replaces native browser confirm() with a premium mobile-first bottom sheet
 */
function ConfirmEndSessionModal({
  isOpen,
  presentCount,
  totalCount,
  absentCount,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  presentCount: number;
  totalCount: number;
  absentCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (isOpen) {
      // Vibrate on open if supported
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(30);
      }
      // Prevent body scroll when sheet is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            key="confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-sm"
            onClick={onCancel}
          />

          {/* Bottom Sheet */}
          <motion.div
            key="confirm-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[90] mx-auto max-w-2xl overflow-hidden rounded-t-[32px] border-t border-white/80 bg-white shadow-[0_-32px_96px_rgba(0,0,0,0.4)]"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            {/* Drag Handle */}
            <div className="flex items-center justify-center py-3">
              <div className="h-1.5 w-12 rounded-full bg-zinc-300" />
            </div>

            {/* Header */}
            <div className="border-b border-zinc-100 p-6 pb-5">
              <div className="mx-auto mb-4 grid size-16 place-items-center rounded-[24px] bg-amber-100 text-amber-600">
                <AlertCircle className="size-8" strokeWidth={2.5} />
              </div>
              <h2 className="text-center text-2xl font-black text-zinc-950">
                إنهاء جلسة الحضور؟
              </h2>
              <p className="mt-2 text-center text-sm font-medium text-zinc-500">
            End Attendance Session?
          </p>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <div className="rounded-[24px] border border-zinc-100 bg-zinc-50 p-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-2xl font-black text-emerald-600">{presentCount}</div>
                <div className="mt-1 text-xs font-bold text-zinc-600">حاضر</div>
              </div>
              <div>
                <div className="text-2xl font-black text-rose-600">{absentCount}</div>
                <div className="mt-1 text-xs font-bold text-zinc-600">متبقي</div>
              </div>
              <div>
                <div className="text-2xl font-black text-zinc-950">{totalCount}</div>
                <div className="mt-1 text-xs font-bold text-zinc-600">الكل</div>
              </div>
            </div>
          </div>

          <p className="text-center text-sm font-semibold leading-relaxed text-zinc-700">
            تم تسجيل حضور <span className="font-black text-emerald-600">{presentCount}</span> من{' '}
            <span className="font-black text-zinc-950">{totalCount}</span> طالب.
            {absentCount > 0 && (
              <>
                {' '}
                سيبقى <span className="font-black text-rose-600">{absentCount}</span> طالب في قائمة المتبقين.
              </>
            )}
          </p>
        </div>

        {/* Actions */}
        <div className="grid gap-2 p-6 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-0">
          <button
            onClick={onConfirm}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-base font-black text-white shadow-[0_6px_0_#047857] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
          >
            <CheckCircle2 className="size-5" />
            إنهاء الجلسة
          </button>
          <button
            onClick={onCancel}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 bg-white text-base font-black text-zinc-950 transition hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98]"
          >
            <Scan className="size-5" />
            متابعة المسح
          </button>
        </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

