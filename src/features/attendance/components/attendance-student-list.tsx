'use client';

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, UserCheck, UserX, Search, QrCode, Clock, TrendingUp, Award, AlertCircle, ArrowLeft, Camera } from 'lucide-react';
import { useLanguage } from '@/contexts/language-context';

// Define AttendanceStudent type locally since it's not exported from scanner-client
interface AttendanceStudent {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  cardToken?: string;
  grade: string;
  section: string;
  isPresent: boolean;
  scannedAt?: string;
}

interface AttendanceStudentListProps {
  students: AttendanceStudent[];
  presentCount: number;
  absentCount: number;
  isOpen: boolean;
  onClose: () => void;
  onMarkPresent: (studentId: string) => void;
}

type FilterMode = 'all' | 'present' | 'absent';

// Lightweight QR Scanner Hook - uses production scanner from main page
function useQRScanner(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onScan: (data: string) => void,
) {
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      try {
        setCameraReady(false);
        setCameraError(null);

        // Wait for video element
        const waitForVideoElement = async (): Promise<HTMLVideoElement> => {
          const startedAt = Date.now();
          while (!videoRef.current) {
            if (cancelled) throw new Error('Scanner cancelled');
            if (Date.now() - startedAt > 5000) {
              throw new Error('Video element not ready');
            }
            await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
          }
          return videoRef.current;
        };

        const videoElement = await waitForVideoElement();

        // Get camera stream
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280, max: 1280 },
            height: { ideal: 720, max: 720 },
            frameRate: { ideal: 15, max: 15 } // Lower FPS for performance
          }
        });

        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;
        videoElement.srcObject = stream;
        videoElement.setAttribute('playsinline', '');
        videoElement.muted = true;

        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Video load timeout')), 10000);
          videoElement.onloadedmetadata = () => {
            clearTimeout(timeout);
            videoElement.play().then(() => resolve()).catch(reject);
          };
        });

        if (cancelled) return;

        // Use production scanner if available, fallback to zxing
        let scanFunction: any;
        try {
          const { decodeQR } = await import('@/lib/scanner');
          scanFunction = decodeQR;
        } catch {
          // Fallback to zxing
          const { BrowserQRCodeReader } = await import('@zxing/library');
          const reader = new BrowserQRCodeReader();
          scanFunction = async (video: HTMLVideoElement) => {
            try {
              const result = await reader.decodeFromVideoElement(video);
              return result ? { studentId: result.getText() } : null;
            } catch {
              return null;
            }
          };
        }

        // Scanning loop
        const scanFrame = async () => {
          if (cancelled || !videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          try {
            const result = await scanFunction(videoRef.current, { mode: 'single', priority: 'balanced' });
            if (result?.studentId) {
              const now = Date.now();
              if (result.studentId !== lastScanRef.current || now - lastScanTimeRef.current >= 1000) {
                lastScanRef.current = result.studentId;
                lastScanTimeRef.current = now;
                onScan(result.studentId);
              }
            }
          } catch {
            // Ignore scan errors
          }

          if (!cancelled) {
            // Scan every 200ms for better performance
            setTimeout(() => {
              animationFrameRef.current = requestAnimationFrame(scanFrame);
            }, 200);
          }
        };

        animationFrameRef.current = requestAnimationFrame(scanFrame);
        setCameraReady(true);
      } catch (err: any) {
        if (!cancelled) {
          setCameraError(
            err?.name === 'NotAllowedError'
              ? 'Camera permission denied'
              : err?.name === 'NotFoundError'
              ? 'No camera found'
              : 'Camera error'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      setCameraReady(false);
    };
  }, [enabled, videoRef, onScan]);

  return { cameraReady, cameraError };
}

export function AttendanceStudentList({
  students,
  presentCount,
  absentCount,
  isOpen,
  onClose,
  onMarkPresent,
}: AttendanceStudentListProps) {
  const { language } = useLanguage();
  const locale = language as 'en' | 'ar';
  const isRTL = locale === 'ar';
  
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [scanningStudent, setScanningStudent] = useState<AttendanceStudent | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Handle QR scan
  const handleQRData = (data: string) => {
    if (!scanningStudent) return;

    // QR codes contain student_id_number (e.g., "179"), not database id
    // Try to parse as JSON { person_id: ... }
    try {
      const parsed = JSON.parse(data);
      if (parsed.person_id && String(parsed.person_id) === scanningStudent.studentId) {
        handleSuccessfulScan(scanningStudent.id);
        return;
      }
    } catch {}

    // Try STUDENT: format
    if (data.startsWith('STUDENT:')) {
      const rest = data.replace('STUDENT:', '');
      const idStr = rest.split(':')[0];
      if (idStr === scanningStudent.studentId) {
        handleSuccessfulScan(scanningStudent.id);
        return;
      }
    }

    // Try as plain number or string
    if (data === scanningStudent.studentId) {
      handleSuccessfulScan(scanningStudent.id);
      return;
    }

    // Try URL with person_id param
    try {
      const url = new URL(data);
      const pid = url.searchParams.get('person_id') || url.searchParams.get('id');
      if (pid && pid === scanningStudent.studentId) {
        handleSuccessfulScan(scanningStudent.id);
        return;
      }
    } catch {}
  };

  const { cameraReady, cameraError } = useQRScanner(videoRef, cameraEnabled, handleQRData);

  // Clean up scanner when component unmounts or sheet closes
  useEffect(() => {
    return () => {
      setCameraEnabled(false);
      setScanningStudent(null);
      setHealthCardStatus(null);
    };
  }, []);

  // Reset scanner state when sheet closes
  useEffect(() => {
    if (!isOpen) {
      setCameraEnabled(false);
      setScanningStudent(null);
      setExpandedStudentId(null);
      setHealthCardStatus(null);
    }
  }, [isOpen]);

  // Health card validation state
  const [healthCardStatus, setHealthCardStatus] = useState<{
    valid: boolean;
    message?: string;
    card?: any;
  } | null>(null);
  const [isCheckingHealthCard, setIsCheckingHealthCard] = useState(false);

  // Start scanning for a student - check health card first
  const handleStartScan = async (student: AttendanceStudent) => {
    setIsCheckingHealthCard(true);
    setHealthCardStatus(null);
    
    try {
      // Check if student has health card
      const supabase = await import('@/lib/supabase/client').then(m => m.createClient());
      const { data: healthCard, error } = await supabase
        .from('health_cards')
        .select('*')
        .eq('student_id', student.personId)
        .eq('is_active', true)
        .maybeSingle();
      
      if (error) throw error;
      
      if (healthCard) {
        // Check if expired
        const now = new Date();
        const expiresAt = healthCard.expires_at ? new Date(healthCard.expires_at) : null;
        
        if (expiresAt && expiresAt < now) {
          setHealthCardStatus({
            valid: false,
            message: isRTL 
              ? `البطاقة الصحية منتهية الصلاحية (انتهت في ${expiresAt.toLocaleDateString('ar')})` 
              : `Health card expired (expired on ${expiresAt.toLocaleDateString('en')})`,
            card: healthCard,
          });
        } else {
          setHealthCardStatus({
            valid: true,
            message: isRTL 
              ? `بطاقة صحية نشطة: ${healthCard.condition_type}` 
              : `Active health card: ${healthCard.condition_type}`,
            card: healthCard,
          });
        }
      }
      
      // Open scanner regardless (just show warning if invalid)
      setScanningStudent(student);
      setCameraEnabled(true);
      setExpandedStudentId(null);
    } catch (err) {
      console.error('Health card check failed:', err);
      // Continue to scanner even if check fails
      setScanningStudent(student);
      setCameraEnabled(true);
      setExpandedStudentId(null);
    } finally {
      setIsCheckingHealthCard(false);
    }
  };

  // Cancel scanning
  const handleCancelScan = () => {
    setScanningStudent(null);
    setCameraEnabled(false);
    setHealthCardStatus(null); // Clear health card status
  };

  // Handle successful scan
  const handleSuccessfulScan = (studentId: string) => {
    onMarkPresent(studentId);
    setScanningStudent(null);
    setCameraEnabled(false);
    setHealthCardStatus(null); // Clear health card status
  };

  // Filter students based on mode and search - memoized with proper deps
  const filteredStudents = useMemo(() => {
    let filtered = students;

    // Apply filter mode
    if (filterMode === 'present') {
      filtered = filtered.filter((s) => s.isPresent);
    } else if (filterMode === 'absent') {
      filtered = filtered.filter((s) => !s.isPresent);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.nameEn.toLowerCase().includes(query) ||
          s.nameAr.includes(query) ||
          s.studentId.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [students, filterMode, searchQuery]);

  // Memoized handlers to prevent re-renders
  const handleStudentClick = useCallback((studentId: string) => {
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
    } else {
      setExpandedStudentId(studentId);
    }
  }, [expandedStudentId]);

  const handleMarkPresentClick = useCallback((student: AttendanceStudent) => {
    handleStartScan(student);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={scanningStudent ? undefined : () => {
              // Clean up scanner state when closing
              setScanningStudent(null);
              setCameraEnabled(false);
              setHealthCardStatus(null);
              onClose();
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Scanner Mode - Inside Sheet */}
            {scanningStudent ? (
              <>
                {/* Scanner Header */}
                <div className="px-6 py-4 bg-zinc-900/90 backdrop-blur-2xl border-b border-white/10">
                  {/* Health card status banner */}
                  {healthCardStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mb-3 px-4 py-3 rounded-xl border ${
                        healthCardStatus.valid
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-amber-500/10 border-amber-500/30'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          healthCardStatus.valid ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}>
                          {healthCardStatus.valid ? (
                            <Check className="w-3 h-3 text-white" />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold ${
                            healthCardStatus.valid ? 'text-emerald-300' : 'text-amber-300'
                          }`}>
                            {healthCardStatus.valid 
                              ? (isRTL ? 'بطاقة صحية صالحة' : 'Valid Health Card')
                              : (isRTL ? 'تحذير: بطاقة منتهية' : 'Warning: Expired Card')
                            }
                          </p>
                          <p className="text-xs text-white/60 mt-0.5">
                            {healthCardStatus.message}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Loading health card check */}
                  {isCheckingHealthCard && (
                    <div className="mb-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
                        <p className="text-xs text-white/50">
                          {isRTL ? 'جاري التحقق من البطاقة الصحية...' : 'Checking health card...'}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={handleCancelScan}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                      >
                        <ArrowLeft className="w-5 h-5 text-white/80" />
                      </motion.button>
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          {isRTL ? `مسح بطاقة ${scanningStudent.nameAr}` : `Scan ${scanningStudent.nameEn}'s Card`}
                        </h2>
                        <p className="text-xs text-white/50">
                          {isRTL ? 'ضع البطاقة أمام الكاميرا' : 'Place card in front of camera'}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setScanningStudent(null);
                        setCameraEnabled(false);
                        setHealthCardStatus(null);
                        onClose();
                      }}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white/80 transition-colors"
                    >
                      {isRTL ? 'إلغاء' : 'Cancel'}
                    </motion.button>
                  </div>
                </div>

                {/* Camera Viewport */}
                <div className="flex-1 relative bg-zinc-950 min-h-[400px]">
                  <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover rounded-b-3xl"
                    playsInline
                    muted
                    autoPlay
                  />

                  {/* Camera not ready */}
                  {!cameraReady && !cameraError && (
                    <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center rounded-b-3xl">
                      <div className="text-center">
                        <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-sm text-white/40 font-medium">
                          {isRTL ? 'جاري تشغيل الكاميرا...' : 'Starting camera...'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Camera error */}
                  {cameraError && (
                    <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center rounded-b-3xl">
                      <div className="text-center px-8">
                        <Camera className="w-10 h-10 text-white/20 mx-auto mb-3" />
                        <p className="text-sm text-white/50 font-medium mb-3">{cameraError}</p>
                        <button
                          onClick={() => {
                            setCameraEnabled(false);
                            setTimeout(() => setCameraEnabled(true), 100);
                          }}
                          className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
                        >
                          {isRTL ? 'إعادة المحاولة' : 'Retry'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Scan frame overlay */}
                  {cameraReady && (
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-56 h-56 relative">
                          {/* Corner brackets - White for dark theme */}
                          <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-white/60 rounded-tl-2xl" />
                          <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-white/60 rounded-tr-2xl" />
                          <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-white/60 rounded-bl-2xl" />
                          <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-white/60 rounded-br-2xl" />

                          {/* Scan line */}
                          <motion.div
                            className="absolute left-4 right-4 h-[2px] bg-gradient-to-r from-transparent via-white/60 to-transparent"
                            animate={{ top: ['15%', '85%', '15%'] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        </div>
                      </div>

                      {/* Instruction text */}
                      <div className="absolute bottom-8 left-0 right-0 flex justify-center px-4">
                        <div className="px-6 py-3 rounded-2xl bg-black/60 backdrop-blur-xl shadow-lg border border-white/10">
                          <p className="text-sm font-semibold text-white text-center">
                            {isRTL ? 'ضع رمز QR في المربع' : 'Place QR code in the frame'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Student Info Footer */}
                <div className="px-6 py-4 bg-zinc-900 border-t border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-7 h-7 text-white/80" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white text-lg truncate">
                        {scanningStudent[isRTL ? 'nameAr' : 'nameEn']}
                      </p>
                      <p className="text-sm text-white/50">
                        {scanningStudent.studentId} • {scanningStudent.grade} - {scanningStudent.section}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </div>

            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {isRTL ? 'قائمة الطلاب' : 'Student List'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {students.length} {isRTL ? 'طالب' : 'students'}
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    // Clean up scanner state when closing
                    setScanningStudent(null);
                    setCameraEnabled(false);
                    setHealthCardStatus(null);
                    onClose();
                  }}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </motion.button>
              </div>
              
              {/* Quick stats cards - Horizontal slider */}
              <div className="overflow-x-auto scrollbar-hide">
                <div className="flex gap-3 pb-2 px-1" style={{ width: 'max-content' }}>
                  <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCheck className="w-5 h-5 text-emerald-600" />
                      <span className="text-sm text-emerald-600 font-medium">
                        {isRTL ? 'حاضر' : 'Present'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
                  </div>
                  
                  <div className="bg-red-50 rounded-xl p-4 border border-red-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <UserX className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-600 font-medium">
                        {isRTL ? 'غائب' : 'Absent'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-red-700">{absentCount}</p>
                  </div>
                  
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      <span className="text-sm text-purple-600 font-medium">
                        {isRTL ? 'النسبة' : 'Rate'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-purple-700">
                      {Math.round((presentCount / students.length) * 100)}%
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-blue-600 font-medium">
                        {isRTL ? 'المجموع' : 'Total'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-blue-700">{students.length}</p>
                  </div>

                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 min-w-[130px] flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-amber-600" />
                      <span className="text-sm text-amber-600 font-medium">
                        {isRTL ? 'متأخر' : 'Late'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-amber-700">
                      {students.filter(s => s.scannedAt && new Date(s.scannedAt).getHours() > 7).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>



            {/* Search */}
            <div className="px-6 py-3">
              <div className="relative">
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث عن طالب...' : 'Search student...'}
                  className={`w-full h-11 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} rounded-xl bg-gray-100 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-6 pb-3">
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'all'
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'الكل' : 'All'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'all' 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {students.length}
                  </span>
                </button>
                <button
                  onClick={() => setFilterMode('present')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'present'
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'حاضر' : 'Present'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'present' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {presentCount}
                  </span>
                </button>
                <button
                  onClick={() => setFilterMode('absent')}
                  className={`
                    flex-1 h-10 rounded-lg text-sm font-semibold transition-all relative overflow-hidden
                    ${
                      filterMode === 'absent'
                        ? 'bg-white text-gray-900 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="relative z-10">{isRTL ? 'غائب' : 'Absent'}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                    filterMode === 'absent' 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {absentCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Student List - Optimized */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="space-y-2">
                {filteredStudents.map((student, index) => {
                  const isExpanded = expandedStudentId === student.id;
                  const isAbsent = !student.isPresent;

                  return (
                    <div
                      key={student.id}
                      className="relative"
                    >
                      {/* Student Card - Simplified animations */}
                      <button
                        onClick={() => handleStudentClick(student.id)}
                        disabled={!isAbsent}
                        className={`
                          w-full p-4 rounded-xl text-left transition-colors relative overflow-hidden
                          ${
                            student.isPresent
                              ? 'bg-emerald-50 border-2 border-emerald-200'
                              : 'bg-white border-2 border-gray-200 hover:border-purple-300'
                          }
                          ${isExpanded ? 'ring-2 ring-purple-500 ring-offset-2' : ''}
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            {/* Status Icon - Simplified */}
                            <div
                              className={`
                              w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
                              ${
                                student.isPresent
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-gray-200 text-gray-500'
                              }
                            `}
                            >
                              {student.isPresent ? (
                                <UserCheck className="w-6 h-6" />
                              ) : (
                                <UserX className="w-6 h-6" />
                              )}
                            </div>

                            {/* Student Info */}
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-900 truncate">
                                {student[isRTL ? 'nameAr' : 'nameEn']}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-500">
                                  {student.studentId}
                                </span>
                                {student.isPresent && student.scannedAt && (
                                  <>
                                    <span className="text-gray-300">•</span>
                                    <div className="flex items-center gap-1 text-emerald-600">
                                      <Clock className="w-3 h-3" />
                                      <span className="text-xs font-medium">
                                        {new Date(String(student.scannedAt)).toLocaleTimeString(
                                          isRTL ? 'ar' : 'en',
                                          { hour: '2-digit', minute: '2-digit' }
                                        )}
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Status badge - Simplified */}
                          {student.isPresent ? (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 border border-emerald-200">
                              <div className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span className="text-xs font-semibold text-emerald-700">
                                {isRTL ? 'حاضر' : 'Present'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200">
                              <AlertCircle className="w-3 h-3 text-red-600" />
                              <span className="text-xs font-semibold text-red-700">
                                {isRTL ? 'غائب' : 'Absent'}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>

                      {/* Expanded Actions - Simplified animation */}
                      {isExpanded && isAbsent && (
                        <div className="pt-3 space-y-2">
                          <button
                            onClick={() => handleMarkPresentClick(student)}
                            className="w-full h-14 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-3 transition-colors"
                          >
                            <QrCode className="w-6 h-6" />
                            <span>
                              {isRTL ? 'مسح QR لتعليم حاضر' : 'Scan QR to Mark Present'}
                            </span>
                          </button>
                          
                          {/* Info text */}
                          <p className="text-xs text-center text-gray-500 px-4">
                            {isRTL 
                              ? 'سيتم فتح الماسح الضوئي لتأكيد حضور الطالب'
                              : 'Scanner will open to confirm student presence'}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Empty State */}
                {filteredStudents.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 font-medium">
                      {isRTL ? 'لا توجد نتائج' : 'No results found'}
                    </p>
                  </div>
                )}
              </div>
            </div>
            </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
