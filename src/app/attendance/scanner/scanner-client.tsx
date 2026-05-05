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

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanTimeRef = useRef<number>(0);
  const scanCooldown = 1500;

  const presentCount = Object.keys(attendance).length;
  const totalCount = students.length;
  const absentCount = Math.max(totalCount - presentCount, 0);
  const completion = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const presentStudents = useMemo(() => students.filter((student) => attendance[student.id]), [students, attendance]);
  const absentStudents = useMemo(() => students.filter((student) => !attendance[student.id]), [students, attendance]);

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
        setAttendance((prev) => ({
          ...prev,
          [data.student.id]: {
            scannedAt: data.record.scannedAt,
            status: 'present',
          },
        }));

        setLastScan({
          result: 'success',
          message: 'تم تسجيل الحضور بنجاح',
          student: students.find((student) => student.id === data.student.id),
          timestamp: Date.now(),
        });

        if (targetStudent && data.student.id === targetStudent.id) {
          setTimeout(() => {
            setTargetStudent(null);
            setShowList(true);
          }, 1400);
        }
      } else if (data.result === 'duplicate') {
        setLastScan({
          result: 'duplicate',
          message: 'تم تسجيل حضور هذا الطالب مسبقا',
          student: data.student ? students.find((student) => student.id === data.student.id) : undefined,
          timestamp: Date.now(),
        });
      } else if (data.result === 'wrong_class') {
        setLastScan({
          result: 'wrong_class',
          message: 'هذا الطالب ليس من هذا الصف',
          timestamp: Date.now(),
        });
      } else {
        setLastScan({
          result: data.result || 'error',
          message: data.message || 'فشل في المسح',
          timestamp: Date.now(),
        });
      }
    } catch (error) {
      console.error('Scan processing error:', error);
      setLastScan({
        result: 'error',
        message: 'خطأ في الاتصال',
        timestamp: Date.now(),
      });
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

  const finishSession = async () => {
    if (!confirm('هل أنت متأكد من إنهاء جلسة الحضور؟')) return;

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
      className="fixed inset-0 isolate overflow-hidden bg-[#f7f7f3] text-zinc-950 antialiased"
      dir="rtl"
      style={{ fontFamily: 'var(--font-arabic), var(--font-latin), system-ui, sans-serif' }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#ffffff_0%,#f5f5ef_42%,#ecefec_100%)]" />
      <div className="absolute inset-x-0 top-0 h-[42svh] bg-[radial-gradient(circle_at_50%_0%,rgba(124,58,237,0.22),transparent_64%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[48svh] bg-[radial-gradient(circle_at_50%_100%,rgba(16,185,129,0.18),transparent_60%)]" />

      <HeaderBar
        grade={grade}
        section={section}
        subject={subject}
        period={period}
        teacherName={teacherName}
        presentCount={presentCount}
        absentCount={absentCount}
        totalCount={totalCount}
        showList={showList}
        onBack={() => router.back()}
        onToggleList={() => setShowList((value) => !value)}
        onFinish={finishSession}
      />

      <main
        className={`relative z-10 h-full px-3 pt-[calc(env(safe-area-inset-top)+78px)] sm:px-6 sm:pb-8 sm:pt-28 lg:px-8 ${
          showList
            ? 'overflow-y-auto pb-[calc(env(safe-area-inset-bottom)+112px)]'
            : 'overflow-hidden pb-[calc(env(safe-area-inset-bottom)+88px)]'
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-3 sm:gap-6">
          <div className={showList ? '' : 'hidden sm:block'}>
            <SessionStrip
              presentCount={presentCount}
              absentCount={absentCount}
              totalCount={totalCount}
              completion={completion}
              scanning={scanning}
            />
          </div>

          <AnimatePresence mode="wait">
            {showList ? (
              <StudentListView
                key="list"
                presentStudents={presentStudents}
                absentStudents={absentStudents}
                onScanStudent={openTargetedScan}
                onStartScanning={startScanning}
              />
            ) : (
              <ScannerView
                key="scanner"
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
            )}
          </AnimatePresence>
        </div>
      </main>

      <BottomActionBar
        scanning={scanning}
        showList={showList}
        onStartScanning={startScanning}
        onStopScanning={stopScanning}
        onToggleList={() => setShowList((value) => !value)}
        onFinish={finishSession}
      />
    </div>
  );
}

function HeaderBar({
  grade,
  section,
  subject,
  period,
  teacherName,
  presentCount,
  absentCount,
  totalCount,
  showList,
  onBack,
  onToggleList,
  onFinish,
}: {
  grade: string;
  section: string;
  subject?: string;
  period?: number;
  teacherName: string;
  presentCount: number;
  absentCount: number;
  totalCount: number;
  showList: boolean;
  onBack: () => void;
  onToggleList: () => void;
  onFinish: () => void;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-black/5 bg-white/70 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+10px)] shadow-[0_16px_48px_rgba(20,20,24,0.08)] backdrop-blur-2xl sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <button
          onClick={onBack}
          className="grid size-11 shrink-0 place-items-center rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300"
          aria-label="العودة"
        >
          <ArrowLeft className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-zinc-950 text-white shadow-[0_6px_0_rgba(0,0,0,0.16)]">
              <QrCode className="size-4" />
            </span>
            <h1 className="truncate text-base font-semibold tracking-normal text-zinc-950 sm:text-xl">ماسح الحضور</h1>
          </div>
          <p className="mt-1 truncate text-xs font-medium text-zinc-500 sm:text-sm">
            الصف {grade} - {section}
            {subject ? ` • ${subject}` : ''}
            {period ? ` • الحصة ${period}` : ''}
            <span className="hidden sm:inline"> • {teacherName}</span>
          </p>
        </div>

        <div className="hidden items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 shadow-sm md:flex">
          <MiniMetric label="حاضر" value={presentCount} tone="text-emerald-600" />
          <div className="h-8 w-px bg-zinc-200" />
          <MiniMetric label="غائب" value={absentCount} tone="text-rose-500" />
          <div className="h-8 w-px bg-zinc-200" />
          <MiniMetric label="الكل" value={totalCount} tone="text-zinc-950" />
        </div>

        <button
          onClick={onToggleList}
          className={`hidden size-11 place-items-center rounded-2xl border shadow-sm transition sm:grid ${
            showList ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300'
          }`}
          aria-label="قائمة الطلاب"
        >
          <List className="size-5" />
        </button>

        <button
          onClick={onFinish}
          className="hidden rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-[0_5px_0_#047857] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none sm:inline-flex"
        >
          إنهاء
        </button>
      </div>
    </header>
  );
}

function MiniMetric({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="min-w-12 text-center">
      <div className={`text-lg font-bold leading-none ${tone}`}>{value}</div>
      <div className="mt-1 text-[11px] font-medium text-zinc-500">{label}</div>
    </div>
  );
}

function SessionStrip({
  presentCount,
  absentCount,
  totalCount,
  completion,
  scanning,
}: {
  presentCount: number;
  absentCount: number;
  totalCount: number;
  completion: number;
  scanning: boolean;
}) {
  return (
    <section className="grid gap-3 sm:grid-cols-[1.3fr_0.7fr]">
      <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white/80 p-4 shadow-[0_20px_60px_rgba(20,20,24,0.08)] backdrop-blur-2xl sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-zinc-500">
              <Radio className={`size-4 ${scanning ? 'text-emerald-500' : 'text-zinc-400'}`} />
              {scanning ? 'Live scan' : 'Ready'}
            </div>
            <p className="mt-2 text-2xl font-bold leading-tight text-zinc-950 sm:text-3xl">{completion}% مكتمل</p>
          </div>
          <div className="grid size-16 place-items-center rounded-[22px] bg-zinc-950 text-white shadow-[0_6px_0_rgba(0,0,0,0.16)]">
            <span className="font-mono text-lg font-semibold">{presentCount}/{totalCount}</span>
          </div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-zinc-200">
          <motion.div
            className="h-full rounded-full bg-[linear-gradient(90deg,#10b981_0%,#22c55e_48%,#8b5cf6_100%)]"
            initial={{ width: 0 }}
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatTile icon={<UserCheck className="size-5" />} label="حاضر" value={presentCount} tone="emerald" />
        <StatTile icon={<UserX className="size-5" />} label="متبقي" value={absentCount} tone="rose" />
      </div>
    </section>
  );
}

function StatTile({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: 'emerald' | 'rose';
}) {
  const toneClass =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
      : 'bg-rose-50 text-rose-700 border-rose-100';

  return (
    <div className={`rounded-[24px] border p-4 shadow-sm ${toneClass}`}>
      <div className="flex items-center justify-between gap-2">
        {icon}
        <span className="text-2xl font-black leading-none">{value}</span>
      </div>
      <p className="mt-3 text-sm font-bold">{label}</p>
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
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.22 }}
      className="grid h-full min-h-0 gap-3 sm:h-auto lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="min-h-0 overflow-hidden rounded-[30px] border border-zinc-950 bg-zinc-950 p-1.5 shadow-[0_24px_80px_rgba(20,20,24,0.25)] sm:rounded-[34px] sm:p-2">
        <div className="relative h-full min-h-0 overflow-hidden rounded-[24px] bg-[#09090b] sm:rounded-[28px]">
          <DotMatrix />

          <div className="relative z-10 flex h-full min-h-0 flex-col p-2.5 sm:block sm:p-6">
            {targetStudent && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 flex items-center gap-3 rounded-[22px] border border-amber-300/40 bg-amber-300/20 p-3 text-white backdrop-blur-xl sm:mb-4 sm:rounded-[24px]"
              >
                <Avatar student={targetStudent} className="size-12 bg-amber-400 text-zinc-950" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-amber-100">امسح بطاقة هذا الطالب فقط</p>
                  <p className="truncate text-base font-bold">{getStudentName(targetStudent)}</p>
                </div>
                <button
                  onClick={onCancelTargeted}
                  className="grid size-10 place-items-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="إلغاء المسح المحدد"
                >
                  <X className="size-5" />
                </button>
              </motion.div>
            )}

            <div className="relative mx-auto min-h-0 w-full flex-1 overflow-hidden rounded-[26px] border border-white/10 bg-black shadow-inner sm:aspect-square sm:max-w-[520px] sm:flex-none sm:rounded-[30px]">
              <MobileScannerHud
                presentCount={presentCount}
                totalCount={totalCount}
                completion={completion}
                scanning={scanning}
              />
              {scanning ? (
                <>
                  <div id="qr-reader" className="h-full w-full [&_video]:!h-full [&_video]:!w-full [&_video]:!object-cover" />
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
                  subtitle="وجه الكاميرا نحو رمز البطاقة. الواجهة تضبط الإطار تلقائيا للموبايل."
                  actionLabel="ابدأ المسح"
                  onAction={onStartScanning}
                />
              )}

              <AnimatePresence>
                {lastScan && (
                  <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    className={`absolute inset-x-3 bottom-3 z-20 rounded-[22px] border p-3 shadow-lg backdrop-blur-xl sm:inset-x-auto sm:-bottom-20 sm:left-0 sm:right-0 sm:mx-auto sm:max-w-[520px] sm:p-4 ${resultTone[lastScan.result]}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-zinc-950 sm:size-12">
                        {lastScan.result === 'success' ? (
                          <CheckCircle2 className="size-6 text-emerald-600" />
                        ) : lastScan.result === 'duplicate' ? (
                          <AlertCircle className="size-6 text-amber-600" />
                        ) : (
                          <XCircle className="size-6 text-rose-600" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold sm:text-base">{lastScan.message}</p>
                        {lastScan.student && <p className="truncate text-xs opacity-80 sm:text-sm">{getStudentName(lastScan.student)}</p>}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {scanning && (
              <div className="mt-4 hidden justify-center sm:flex">
                <button
                  onClick={onStopScanning}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/20"
                >
                  <X className="size-5" />
                  إيقاف المسح
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="hidden gap-4 lg:grid lg:content-start">
        <div className="rounded-[30px] border border-white/80 bg-white/80 p-5 shadow-[0_20px_60px_rgba(20,20,24,0.08)] backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-[18px] bg-violet-600 text-white shadow-[0_5px_0_#5b21b6]">
              <Sparkles className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-950">وضع سريع وآمن</p>
              <p className="text-xs font-medium text-zinc-500">مصمم للحصة، الممر، والطابور</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            <InfoRow icon={<ShieldCheck className="size-4" />} label="جلسة محمية" value="نشطة" />
            <InfoRow icon={<CircleDot className="size-4" />} label="الإكمال" value={`${completion}%`} />
            <InfoRow icon={<Scan className="size-4" />} label="النمط" value={targetStudent ? 'طالب محدد' : 'مسح جماعي'} />
          </div>
        </div>

        <button
          onClick={onStartScanning}
          className="hidden items-center justify-between rounded-[28px] bg-emerald-500 p-5 text-right text-white shadow-[0_7px_0_#047857] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none lg:flex"
        >
          <span>
            <span className="block text-lg font-black">{scanning ? 'المسح يعمل' : 'ابدأ المسح'}</span>
            <span className="block text-sm font-semibold text-emerald-50">فتح الكاميرا الخلفية</span>
          </span>
          <Scan className="size-7" />
        </button>
      </aside>
    </motion.section>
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
      <div className="absolute left-8 top-8 size-14 rounded-tl-[22px] border-l-4 border-t-4 border-emerald-300" />
      <div className="absolute right-8 top-8 size-14 rounded-tr-[22px] border-r-4 border-t-4 border-emerald-300" />
      <div className="absolute bottom-8 left-8 size-14 rounded-bl-[22px] border-b-4 border-l-4 border-emerald-300" />
      <div className="absolute bottom-8 right-8 size-14 rounded-br-[22px] border-b-4 border-r-4 border-emerald-300" />
      <motion.div
        className="absolute left-10 right-10 h-1 rounded-full bg-[linear-gradient(90deg,transparent,#34d399,#a78bfa,transparent)] shadow-[0_0_28px_rgba(52,211,153,0.8)]"
        animate={{ top: ['18%', '82%', '18%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {processing && (
        <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-sm">
          <div className="grid size-16 place-items-center rounded-3xl bg-white text-zinc-950 shadow-2xl">
            <RotateCcw className="size-7 animate-spin" />
          </div>
        </div>
      )}
    </div>
  );
}

function MobileScannerHud({
  presentCount,
  totalCount,
  completion,
  scanning,
}: {
  presentCount: number;
  totalCount: number;
  completion: number;
  scanning: boolean;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 sm:hidden">
      <div className="grid grid-cols-3 items-center rounded-full border border-white/10 bg-zinc-950/75 px-3 py-2 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center gap-1.5 text-xs font-black">
          <span className={`size-2 rounded-full ${scanning ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]' : 'bg-zinc-500'}`} />
          {presentCount}/{totalCount}
        </div>
        <div className="text-center font-mono text-sm font-black">{completion}%</div>
        <div className="flex items-center justify-end gap-1.5 text-xs font-black text-zinc-300">
          <Scan className="size-4" />
          QR
        </div>
      </div>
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
    <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
      <div className="max-w-xs">
        <div
          className={`mx-auto grid size-20 place-items-center rounded-[28px] ${
            danger ? 'bg-rose-500 text-white shadow-[0_6px_0_#be123c]' : 'bg-white text-zinc-950 shadow-[0_6px_0_rgba(255,255,255,0.18)]'
          }`}
        >
          {icon}
        </div>
        <h2 className="mt-6 text-2xl font-black">{title}</h2>
        <p className="mt-2 text-sm font-medium leading-6 text-white/70">{subtitle}</p>
        <button
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-black text-white shadow-[0_6px_0_#047857] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
        >
          <Scan className="size-5" />
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-100 px-3 py-3">
      <div className="flex items-center gap-2 text-sm font-bold text-zinc-600">
        {icon}
        {label}
      </div>
      <span className="text-sm font-black text-zinc-950">{value}</span>
    </div>
  );
}

function StudentListView({
  presentStudents,
  absentStudents,
  onScanStudent,
  onStartScanning,
}: {
  presentStudents: Student[];
  absentStudents: Student[];
  onScanStudent: (student: Student) => void;
  onStartScanning: () => void;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.22 }}
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <StudentColumn
        title="الطلاب الحاضرون"
        count={presentStudents.length}
        icon={<UserCheck className="size-5" />}
        tone="present"
        students={presentStudents}
        emptyTitle="لا يوجد طلاب حاضرون بعد"
        emptyAction="ابدأ المسح"
        onEmptyAction={onStartScanning}
      />
      <StudentColumn
        title="الطلاب المتبقون"
        count={absentStudents.length}
        icon={<UserX className="size-5" />}
        tone="absent"
        students={absentStudents}
        emptyTitle="جميع الطلاب حاضرون"
        onScanStudent={onScanStudent}
      />
    </motion.section>
  );
}

function StudentColumn({
  title,
  count,
  icon,
  tone,
  students,
  emptyTitle,
  emptyAction,
  onEmptyAction,
  onScanStudent,
}: {
  title: string;
  count: number;
  icon: ReactNode;
  tone: 'present' | 'absent';
  students: Student[];
  emptyTitle: string;
  emptyAction?: string;
  onEmptyAction?: () => void;
  onScanStudent?: (student: Student) => void;
}) {
  const isPresent = tone === 'present';

  return (
    <div className="overflow-hidden rounded-[30px] border border-white/80 bg-white/[.82] shadow-[0_20px_60px_rgba(20,20,24,0.08)] backdrop-blur-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div
            className={`grid size-12 place-items-center rounded-[18px] text-white shadow-[0_5px_0_rgba(0,0,0,0.18)] ${
              isPresent ? 'bg-emerald-500' : 'bg-zinc-950'
            }`}
          >
            {icon}
          </div>
          <div>
            <h2 className="text-lg font-black text-zinc-950">{title}</h2>
            <p className="text-sm font-semibold text-zinc-500">{count} طالب</p>
          </div>
        </div>
      </div>

      <div className="max-h-[62svh] space-y-2 overflow-y-auto p-3 sm:p-4">
        {students.length === 0 ? (
          <div className="grid min-h-56 place-items-center rounded-[24px] border border-dashed border-zinc-200 bg-zinc-50 p-6 text-center">
            <div>
              <CheckCircle2 className={`mx-auto size-12 ${isPresent ? 'text-zinc-300' : 'text-emerald-500'}`} />
              <p className="mt-3 text-base font-black text-zinc-900">{emptyTitle}</p>
              {emptyAction && onEmptyAction && (
                <button
                  onClick={onEmptyAction}
                  className="mt-4 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-black text-white shadow-[0_5px_0_#047857] transition active:translate-y-1 active:shadow-none"
                >
                  {emptyAction}
                </button>
              )}
            </div>
          </div>
        ) : (
          students.map((student) => {
            const content = (
              <div className="flex items-center gap-3">
                <Avatar
                  student={student}
                  className={isPresent ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-950'}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-zinc-950 sm:text-base">{getStudentName(student)}</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-zinc-500">
                    {student.student_id_number || `#${student.id}`}
                  </p>
                </div>
                {isPresent ? (
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                ) : (
                  <div className="flex shrink-0 items-center gap-1 text-sm font-black text-zinc-950">
                    مسح
                    <ChevronRight className="size-5 rotate-180" />
                  </div>
                )}
              </div>
            );

            if (isPresent || !onScanStudent) {
              return (
                <div key={student.id} className="rounded-[22px] border border-zinc-100 bg-white p-3 shadow-sm">
                  {content}
                </div>
              );
            }

            return (
              <button
                key={student.id}
                onClick={() => onScanStudent(student)}
                className="w-full rounded-[22px] border border-zinc-100 bg-white p-3 text-right shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-200 active:translate-y-0"
              >
                {content}
              </button>
            );
          })
        )}
      </div>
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

function BottomActionBar({
  scanning,
  showList,
  onStartScanning,
  onStopScanning,
  onToggleList,
  onFinish,
}: {
  scanning: boolean;
  showList: boolean;
  onStartScanning: () => void;
  onStopScanning: () => void;
  onToggleList: () => void;
  onFinish: () => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white/[.82] px-4 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-3 shadow-[0_-16px_48px_rgba(20,20,24,0.10)] backdrop-blur-2xl sm:hidden">
      <div className="mx-auto grid max-w-md grid-cols-[1fr_1.25fr_1fr] gap-2">
        <button
          onClick={onToggleList}
          className={`grid h-14 place-items-center rounded-2xl border text-xs font-black shadow-sm ${
            showList ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 bg-white text-zinc-950'
          }`}
        >
          <List className="mb-0.5 size-5" />
          القائمة
        </button>
        <button
          onClick={scanning ? onStopScanning : onStartScanning}
          className={`inline-flex h-14 items-center justify-center gap-2 rounded-2xl text-sm font-black text-white transition active:translate-y-1 active:shadow-none ${
            scanning ? 'bg-zinc-950 shadow-[0_5px_0_#27272a]' : 'bg-emerald-500 shadow-[0_5px_0_#047857]'
          }`}
        >
          {scanning ? <X className="size-5" /> : <Scan className="size-5" />}
          {scanning ? 'إيقاف' : 'مسح'}
        </button>
        <button
          onClick={onFinish}
          className="grid h-14 place-items-center rounded-2xl border border-emerald-200 bg-emerald-50 text-xs font-black text-emerald-700 shadow-sm"
        >
          <CheckCircle2 className="mb-0.5 size-5" />
          إنهاء
        </button>
      </div>
    </nav>
  );
}
