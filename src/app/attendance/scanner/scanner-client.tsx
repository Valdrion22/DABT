'use client';

/**
 * Premium QR Attendance Scanner - Client Component
 * Apple-level immersive full-screen scanning experience
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode, X, CheckCircle2, XCircle, AlertCircle, Users,
  Calendar, Clock, List, ArrowLeft, Scan, Zap, UserCheck,
  UserX, ChevronRight, Camera, AlertTriangle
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

export function AttendanceScannerClient({
  sessionId,
  teacherId,
  teacherName,
  schoolId,
  grade,
  section,
  subject,
  period,
  students,
  initialAttendance
}: AttendanceScannerClientProps) {
  const router = useRouter();
  const [attendance, setAttendance] = useState<Record<number, AttendanceRecord>>(initialAttendance);
  const [scanning, setScanning] = useState(false);
  const [showList, setShowList] = useState(false);
  const [targetStudent, setTargetStudent] = useState<Student | null>(null);
  const [lastScan, setLastScan] = useState<{
    result: ScanResult;
    message: string;
    student?: Student;
    timestamp: number;
  } | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanTimeRef = useRef<number>(0);
  const scanCooldown = 1500; // 1.5 seconds between scans

  const presentCount = Object.keys(attendance).length;
  const totalCount = students.length;
  const absentCount = totalCount - presentCount;

  // Initialize scanner
  useEffect(() => {
    if (!scanning) return;

    const initScanner = async () => {
      try {
        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        const config = {
          fps: 10,
          qrbox: { width: 280, height: 280 },
          aspectRatio: 1.0
        };

        await scanner.start(
          { facingMode: 'environment' },
          config,
          handleScanSuccess,
          handleScanError
        );

        setCameraError(null);
      } catch (error) {
        console.error('Scanner init error:', error);
        setCameraError('فشل في تشغيل الكاميرا. تأكد من منح الإذن.');
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [scanning]);

  const handleScanSuccess = useCallback(async (decodedText: string) => {
    // Cooldown check
    const now = Date.now();
    if (now - lastScanTimeRef.current < scanCooldown) {
      return;
    }
    lastScanTimeRef.current = now;

    if (processing) return;
    setProcessing(true);

    try {
      const response = await fetch('/api/attendance/scan-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: decodedText,
          sessionId,
          teacherId
        })
      });

      const data = await response.json();

      if (data.ok && data.result === 'success' && data.student) {
        // Success
        setAttendance(prev => ({
          ...prev,
          [data.student.id]: {
            scannedAt: data.record.scannedAt,
            status: 'present'
          }
        }));

        setLastScan({
          result: 'success',
          message: 'تم تسجيل الحضور بنجاح',
          student: students.find(s => s.id === data.student.id),
          timestamp: Date.now()
        });

        // If in targeted mode and correct student, exit
        if (targetStudent && data.student.id === targetStudent.id) {
          setTimeout(() => {
            setTargetStudent(null);
            setShowList(true);
          }, 1500);
        }
      } else if (data.result === 'duplicate') {
        setLastScan({
          result: 'duplicate',
          message: 'تم تسجيل حضور هذا الطالب مسبقاً',
          student: data.student ? students.find(s => s.id === data.student.id) : undefined,
          timestamp: Date.now()
        });
      } else if (data.result === 'wrong_class') {
        setLastScan({
          result: 'wrong_class',
          message: 'هذا الطالب ليس من هذا الصف',
          timestamp: Date.now()
        });
      } else {
        setLastScan({
          result: data.result || 'error',
          message: data.message || 'فشل في المسح',
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('Scan processing error:', error);
      setLastScan({
        result: 'error',
        message: 'خطأ في الاتصال',
        timestamp: Date.now()
      });
    } finally {
      setProcessing(false);
    }
  }, [sessionId, teacherId, students, targetStudent, processing]);

  const handleScanError = useCallback((error: string) => {
    // Ignore scan errors (they happen constantly)
  }, []);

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
      // Close session
      const response = await fetch('/api/attendance/close-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });

      if (response.ok) {
        router.push('/dashboard/attendance');
      }
    } catch (error) {
      console.error('Failed to close session:', error);
    }
  };

  const presentStudents = students.filter(s => attendance[s.id]);
  const absentStudents = students.filter(s => !attendance[s.id]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 overflow-hidden" dir="rtl">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-xl flex items-center justify-center transition-all"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
              
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <QrCode className="w-6 h-6" />
                  مسح الحضور
                </h1>
                <p className="text-sm text-white/70 mt-0.5">
                  الصف {grade} - {section}
                  {subject && ` • ${subject}`}
                  {period && ` • الحصة ${period}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-6 px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{presentCount}</div>
                  <div className="text-xs text-white/70">حاضر</div>
                </div>
                <div className="w-px h-8 bg-white/20" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{absentCount}</div>
                  <div className="text-xs text-white/70">غائب</div>
                </div>
                <div className="w-px h-8 bg-white/20" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{totalCount}</div>
                  <div className="text-xs text-white/70">المجموع</div>
                </div>
              </div>

              <button
                onClick={() => setShowList(!showList)}
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 text-white font-semibold flex items-center gap-2 transition-all"
              >
                <List className="w-5 h-5" />
                <span className="hidden sm:inline">القائمة</span>
              </button>

              <button
                onClick={finishSession}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold flex items-center gap-2 shadow-lg shadow-green-500/25 transition-all"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span className="hidden sm:inline">إنهاء</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 top-20 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                onStartScanning={startScanning}
                onStopScanning={stopScanning}
                onCancelTargeted={cancelTargetedScan}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Scanner View Component
function ScannerView({
  scanning,
  targetStudent,
  lastScan,
  cameraError,
  processing,
  presentCount,
  totalCount,
  onStartScanning,
  onStopScanning,
  onCancelTargeted
}: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-2xl mx-auto"
    >
      {/* Targeted Student Banner */}
      {targetStudent && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-6 rounded-3xl bg-amber-500/20 backdrop-blur-xl border-2 border-amber-400/30"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                {targetStudent.full_name_ar.charAt(0)}
              </div>
              <div>
                <p className="text-sm text-amber-200 font-semibold mb-1">امسح بطاقة هذا الطالب فقط</p>
                <p className="text-xl font-bold text-white">{targetStudent.full_name_ar}</p>
                <p className="text-sm text-amber-200 mt-0.5">
                  الصف {targetStudent.grade} - {targetStudent.section}
                </p>
              </div>
            </div>
            <button
              onClick={onCancelTargeted}
              className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Scanner Card */}
      <div className="rounded-[32px] bg-white/10 backdrop-blur-2xl border border-white/20 overflow-hidden shadow-2xl">
        {/* Progress Bar */}
        <div className="h-2 bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${(presentCount / totalCount) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>

        {/* Scanner Area */}
        <div className="p-8">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-black/40 border-4 border-white/20">
            {scanning ? (
              <>
                <div id="qr-reader" className="w-full h-full" />
                
                {/* Scanning Overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Corner Brackets */}
                  <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-white rounded-tl-2xl" />
                  <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-white rounded-tr-2xl" />
                  <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-white rounded-bl-2xl" />
                  <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-white rounded-br-2xl" />
                  
                  {/* Scanning Line */}
                  <motion.div
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent"
                    animate={{ top: ['10%', '90%', '10%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>

                {processing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                    <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                  </div>
                )}
              </>
            ) : cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-10 h-10 text-red-400" />
                </div>
                <p className="text-white font-semibold mb-2">خطأ في الكاميرا</p>
                <p className="text-white/70 text-sm">{cameraError}</p>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mb-6 shadow-2xl shadow-purple-500/50">
                  <Camera className="w-12 h-12 text-white" />
                </div>
                <p className="text-white text-lg font-semibold mb-2">جاهز للمسح</p>
                <p className="text-white/70 text-sm mb-6">اضغط على زر البدء لتشغيل الكاميرا</p>
                <button
                  onClick={onStartScanning}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold flex items-center gap-3 shadow-lg shadow-green-500/25 transition-all"
                >
                  <Scan className="w-6 h-6" />
                  ابدأ المسح
                </button>
              </div>
            )}
          </div>

          {/* Scan Result Feedback */}
          <AnimatePresence>
            {lastScan && Date.now() - lastScan.timestamp < 3000 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`mt-6 p-6 rounded-2xl border-2 ${
                  lastScan.result === 'success'
                    ? 'bg-green-500/20 border-green-400/30'
                    : lastScan.result === 'duplicate'
                    ? 'bg-amber-500/20 border-amber-400/30'
                    : 'bg-red-500/20 border-red-400/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                    lastScan.result === 'success'
                      ? 'bg-green-500'
                      : lastScan.result === 'duplicate'
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                  }`}>
                    {lastScan.result === 'success' ? (
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    ) : lastScan.result === 'duplicate' ? (
                      <AlertCircle className="w-8 h-8 text-white" />
                    ) : (
                      <XCircle className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold text-lg">{lastScan.message}</p>
                    {lastScan.student && (
                      <p className="text-white/80 text-sm mt-1">{lastScan.student.full_name_ar}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          {scanning && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={onStopScanning}
                className="px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 text-white font-semibold flex items-center gap-2 transition-all"
              >
                <X className="w-5 h-5" />
                إيقاف المسح
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Student List View Component
function StudentListView({
  presentStudents,
  absentStudents,
  onScanStudent,
  onStartScanning
}: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* Present Students */}
      <div className="rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 overflow-hidden">
        <div className="p-6 border-b border-white/10 bg-green-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">الطلاب الحاضرون</h3>
                <p className="text-sm text-white/70">{presentStudents.length} طالب</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 max-h-[600px] overflow-y-auto space-y-2">
          {presentStudents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-white/50">لا يوجد طلاب حاضرون بعد</p>
              <button
                onClick={onStartScanning}
                className="mt-4 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition-all"
              >
                ابدأ المسح
              </button>
            </div>
          ) : (
            presentStudents.map((student: Student) => (
              <div
                key={student.id}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold shadow-lg">
                    {student.full_name_ar.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{student.full_name_ar}</p>
                    <p className="text-sm text-white/60">
                      {student.student_id_number || `#${student.id}`}
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Absent Students */}
      <div className="rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 overflow-hidden">
        <div className="p-6 border-b border-white/10 bg-red-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center">
                <UserX className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">الطلاب الغائبون</h3>
                <p className="text-sm text-white/70">{absentStudents.length} طالب</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 max-h-[600px] overflow-y-auto space-y-2">
          {absentStudents.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <p className="text-white font-semibold">جميع الطلاب حاضرون!</p>
            </div>
          ) : (
            absentStudents.map((student: Student) => (
              <button
                key={student.id}
                onClick={() => onScanStudent(student)}
                className="w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-right group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold">
                    {student.full_name_ar.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{student.full_name_ar}</p>
                    <p className="text-sm text-white/60">
                      {student.student_id_number || `#${student.id}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm text-white/70 group-hover:text-white transition-colors">
                      مسح
                    </span>
                    <ChevronRight className="w-5 h-5 text-white/50 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
