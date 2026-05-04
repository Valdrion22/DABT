"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/contexts/language-context';
import { createClient } from '@/lib/supabase/client';
import { AttendanceModeSwitcher } from '@/features/attendance/components/attendance-mode-switcher';
import { AttendanceStudentList } from '@/features/attendance/components/attendance-student-list';
import { AttendanceDoneButton } from '@/features/attendance/components/attendance-done-button';
import { OfflineIndicator } from '@/features/attendance/components/offline-indicator';
import { useAttendanceSession } from '@/features/attendance/hooks/use-attendance-session';
import type { ScanType } from '@/features/scanner/lib/mode-config';
import { extractStudentId } from '@/lib/scanner/validation/format';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Users, UserCheck, UserX, VideoOff, Flashlight, Zap } from 'lucide-react';
interface AttendanceStudent {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  cardToken?: string;
  cardId?: string; // UUID from student_cards.id (canonical DABT:CARD payload)
  grade: string;
  section: string;
  isPresent: boolean;
  scannedAt?: string;
}

// ─── Production QR Scanner Hook ────────────────────────────────────
// Uses production scanner with all optimizations
import { getBenchmarkStats } from '@/lib/scanner';
import { decode as decodeImageData, extractFrame } from '@/lib/scanner/core/decoder';

function useProductionQRScanner(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onScan: (data: string, position?: { x: number; y: number }) => void,
  mode: 'single' | 'multi' = 'multi', // NEW: mode-aware scanning
) {
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState({ fps: 0, decodeMs: 0, hitRate: 0 });
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [lowLight, setLowLight] = useState(false);
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);
  const recentScansRef = useRef<Map<string, number>>(new Map());
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isScanningRef = useRef(false);
  const pausedForSingleScanRef = useRef(false); // NEW: track single-mode pause
  const cornerAnimationRef = useRef<Array<{ x: number; y: number; timestamp: number }>>([]);
  const metricsIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lightCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const barcodeDetectorRef = useRef<any>(null);
  const decodeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      try {
        setCameraReady(false);
        setCameraError(null);

        // Wait until the video ref is mounted (first render can be null).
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

        // Check if camera API is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera API not supported');
        }

        // Request camera access
        let stream: MediaStream;
        try {
          // Try rear camera first (mobile)
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1920, max: 1920 },
              height: { ideal: 1080, max: 1080 },
              frameRate: { ideal: 30, max: 30 }
            }
          });
        } catch (rearError) {
          // Fallback to any camera (desktop)
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1920, max: 1920 },
              height: { ideal: 1080, max: 1080 },
              frameRate: { ideal: 30, max: 30 }
            }
          });
        }

        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        // Check torch support
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities?.();
        if (capabilities && 'torch' in capabilities) {
          setTorchSupported(true);
        }

        // Attach stream to video element
        videoElement.srcObject = stream;
        videoElement.setAttribute('playsinline', '');
        videoElement.setAttribute('webkit-playsinline', '');
        videoElement.muted = true;

        // Wait for video to be ready
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Video load timeout')), 10000);
          
          videoElement.onloadedmetadata = () => {
            clearTimeout(timeout);
            videoElement.play()
              .then(() => resolve())
              .catch(reject);
          };
        });

        if (cancelled) return;

        // Update metrics periodically
        metricsIntervalRef.current = setInterval(() => {
          const stats = getBenchmarkStats();
          setMetrics({
            fps: stats.fps,
            decodeMs: Math.round(stats.decodeMs),
            hitRate: Math.round(stats.hitRate * 100),
          });
        }, 500);

        // Low light detection
        const checkLowLight = () => {
          if (!videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) return;
          
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          
          canvas.width = 160;
          canvas.height = 120;
          ctx.drawImage(videoRef.current, 0, 0, 160, 120);
          
          const imageData = ctx.getImageData(0, 0, 160, 120);
          const data = imageData.data;
          let brightness = 0;
          
          for (let i = 0; i < data.length; i += 16) {
            brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
          }
          
          const avgBrightness = brightness / (data.length / 16);
          setLowLight(avgBrightness < 60);
        };
        
        lightCheckIntervalRef.current = setInterval(checkLowLight, 2000);

        // Initialize native barcode detector when available.
        if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
          try {
            const Detector = (window as any).BarcodeDetector;
            barcodeDetectorRef.current = new Detector({ formats: ['qr_code'] });
          } catch {
            barcodeDetectorRef.current = null;
          }
        }

        // Stable scanning loop (native detector + decodeQR fallback).
        const scanFrame = async () => {
          if (cancelled || !videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          // Skip if already scanning or paused for single-mode
          if (isScanningRef.current || pausedForSingleScanRef.current) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          isScanningRef.current = true;

          try {
            const video = videoRef.current;
            const now = Date.now();
            let decodedValue: string | null = null;
            let decodedCorners: Array<{ x: number; y: number }> = [];

            const detector = barcodeDetectorRef.current;
            if (detector) {
              if (!decodeCanvasRef.current) {
                decodeCanvasRef.current = document.createElement('canvas');
              }
              const canvas = decodeCanvasRef.current;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const detections = await detector.detect(canvas);
                const first = detections?.[0];
                if (first?.rawValue) {
                  decodedValue = String(first.rawValue);
                  decodedCorners = (first.cornerPoints || []).map((p: any) => ({ x: Number(p.x), y: Number(p.y) }));
                }
              }
            }

            if (!decodedValue) {
              // Minimal fallback path: direct frame extraction + ZXing decode.
              const imageData = extractFrame(video, false, {
                frameSkip: 1,
                scaleMultiplier: 1,
              });
              if (imageData) {
                const fallback = await decodeImageData(imageData, 70);
                if (fallback?.text) {
                  decodedValue = fallback.text;
                  decodedCorners = fallback.points || [];
                }
              }
            }

            if (decodedValue && !cancelled) {
              const dedupeKey = decodedValue.trim();
              const lastSeenAt = recentScansRef.current.get(dedupeKey) ?? 0;
              const debounceMs = mode === 'multi' ? 800 : 500;
              if (now - lastSeenAt >= debounceMs) {
                recentScansRef.current.set(dedupeKey, now);

                let position: { x: number; y: number } | undefined;
                if (decodedCorners.length > 0 && video.videoWidth > 0 && video.videoHeight > 0) {
                  const sumX = decodedCorners.reduce((sum, c) => sum + c.x, 0);
                  const sumY = decodedCorners.reduce((sum, c) => sum + c.y, 0);
                  position = {
                    x: (sumX / decodedCorners.length / video.videoWidth) * 100,
                    y: (sumY / decodedCorners.length / video.videoHeight) * 100,
                  };
                  cornerAnimationRef.current = [{ x: position.x, y: position.y, timestamp: now }];
                } else {
                  cornerAnimationRef.current = [];
                }

                onScan(dedupeKey, position);

                if (mode === 'single') {
                  pausedForSingleScanRef.current = true;
                  setTimeout(() => {
                    pausedForSingleScanRef.current = false;
                    cornerAnimationRef.current = [];
                  }, 900);
                }
              }
            }
          } catch (error) {
            // Ignore decode errors, keep scanning
          }

          isScanningRef.current = false;
          
          if (!cancelled) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
          }
        };

        // Start scanning
        animationFrameRef.current = requestAnimationFrame(scanFrame);

        if (!cancelled) {
          setCameraReady(true);
        }
      } catch (err: any) {
        // Ignore expected cancellation during remount/teardown.
        if (cancelled || err?.message === 'Scanner cancelled') {
          return;
        }

        console.error('❌ Camera error:', err);
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission denied'
            : err?.name === 'NotFoundError'
            ? 'No camera found'
            : err?.message || 'Camera error'
        );
      }
    })();

    return () => {
      cancelled = true;
      
      // Clear intervals
      if (metricsIntervalRef.current) {
        clearInterval(metricsIntervalRef.current);
        metricsIntervalRef.current = null;
      }
      if (lightCheckIntervalRef.current) {
        clearInterval(lightCheckIntervalRef.current);
        lightCheckIntervalRef.current = null;
      }
      
      // Cancel animation frame
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      // Stop media stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      // Clear video element
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.onloadedmetadata = null;
      }
      
      setCameraReady(false);
      setCameraError(null);
      pausedForSingleScanRef.current = false;
      recentScansRef.current.clear();
      cornerAnimationRef.current = [];
    };
  }, [enabled, videoRef, onScan, mode]);

  const toggleTorch = async () => {
    if (!streamRef.current || !torchSupported) return;
    
    try {
      const track = streamRef.current.getVideoTracks()[0];
      await track.applyConstraints({
        advanced: [{ torch: !torchEnabled } as any]
      });
      setTorchEnabled(!torchEnabled);
    } catch (error) {
      console.error('Torch toggle failed:', error);
    }
  };

  return { 
    cameraReady, 
    cameraError, 
    metrics, 
    torchSupported, 
    torchEnabled, 
    toggleTorch,
    lowLight,
    corners: cornerAnimationRef.current,
  };
}

// ─── Main Scanner Content ───────────────────────────────────────────
function AttendanceScannerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded: translationsReady, language  } = useLanguage();

  // Accept both 'grade' and 'class' params for backwards compat
  const grade = searchParams.get('grade') || searchParams.get('class');
  const section = searchParams.get('section');
  const subject = searchParams.get('subject');
  const period = searchParams.get('period');
  const sessionId = searchParams.get('sessionId') || searchParams.get('session');

  const locale = language as 'en' | 'ar';

  // State
  const [scanMode, setScanMode] = useState<ScanType>('multi');
  const [students, setStudents] = useState<AttendanceStudent[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [showStudentList, setShowStudentList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastScannedName, setLastScannedName] = useState('');
  const [showScanFlash, setShowScanFlash] = useState(false);
  const [showDetectedFlash, setShowDetectedFlash] = useState(false);
  const [showUnknownScanFlash, setShowUnknownScanFlash] = useState(false);
  const [unknownScanMessage, setUnknownScanMessage] = useState('');
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [mainScannerDisabled, setMainScannerDisabled] = useState(false);
  const [scanPositions, setScanPositions] = useState<Array<{ id: string; x: number; y: number; name: string }>>([]);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Session management
  const { 
    session, 
    startSession, 
    addScan: addSessionScan, 
    closeSession,
    isOnline,
    pendingCount 
  } = useAttendanceSession();

  // Auto-start session when component mounts
  useEffect(() => {
    if (!session && grade && section && period) {
      // Get user data for teacherId/schoolId
      (async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const { data: userData } = await supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single();
        
        if (userData) {
          startSession({
            grade,
            section,
            periodNumber: parseInt(period),
            subject: subject ? decodeURIComponent(subject) : undefined,
            teacherId: user.id,
            schoolId: (userData as any).school_id,
          });
        }
      })();
    }
  }, [session, grade, section, period, subject, startSession]);

  // Fetch students from Supabase
  useEffect(() => {
    async function fetchStudents() {
      if (!grade || !section) {
        setIsLoadingStudents(false);
        return;
      }
      try {
        // Use client-side Supabase instead of server queries
        const supabase = createClient();
        
        // Get current user's school_id
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const { data: userData } = await supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single();
        
        if (!userData) throw new Error('User data not found');
        
        // Fetch students + any issued cards (we match DABT:CARD:{card_id} scans)
        const { data: studentsData, error } = await supabase
          .from('students')
          .select(`*, student_cards ( id, status )`)
          .eq('school_id', (userData as any).school_id)
          .eq('grade', grade)
          .eq('section', section)
          .eq('is_active', true)
          .eq('is_deleted', false)
          .order('full_name_ar');

        if (error) throw error;

        if (studentsData) {
          const transformedStudents: AttendanceStudent[] = studentsData.map((s: any) => ({
            id: s.id?.toString(),
            nameEn: s.full_name_en || 'Unknown',
            nameAr: s?.full_name_ar || 'غير معروف',
            studentId: s.student_id_number || s.id?.toString(),
            cardToken: s.card_token || undefined,
            cardId: Array.isArray(s.student_cards)
              ? (s.student_cards.find((c: any) => c?.status === 'active')?.id ?? undefined)
              : undefined,
            grade: s.grade || grade,
            section: s.section || section,
            isPresent: false,
            scannedAt: undefined,
          }));
          setStudents(transformedStudents);
        } else {
          setErrorMessage(locale === 'ar' ? 'فشل تحميل الطلاب' : 'Failed to load students');
          setShowError(true);
        }
      } catch {
        setErrorMessage(locale === 'ar' ? 'خطأ في التحميل' : 'Error loading students');
        setShowError(true);
      } finally {
        setIsLoadingStudents(false);
      }
    }
    fetchStudents();
  }, [grade, section, sessionId, locale]);

  const presentCount = students.filter(s => s.isPresent).length;
  const absentCount = students.filter(s => !s.isPresent).length;
  const totalCount = students.length;
  const rate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  // Handle scan result (from QR code)
  const handleScan = useCallback(async (qrValue: string, position?: { x: number; y: number }) => {
    const normalized = qrValue.trim();
    let matchedStudent = false;
    let wasDuplicate = false;

    setStudents(prev => {
      // Match by student_id_number, database id, or card token.
      // Also handle STUDENT:{id} format directly
      let lookupValue = normalized;
      if (normalized.startsWith('STUDENT:')) {
        const rest = normalized.replace('STUDENT:', '');
        lookupValue = rest.split(':')[0]; // Extract ID from STUDENT:{id} or STUDENT:{id}:{token}
      }

      // Handle canonical printed card format: DABT:CARD:{card_id}
      const cardIdFromDabt =
        normalized.startsWith('DABT:CARD:') ? normalized.replace('DABT:CARD:', '').trim() : null;
      
      const student = prev.find(
        s =>
          s.studentId === lookupValue ||
          s.id === lookupValue ||
          s.cardToken === normalized ||
          (cardIdFromDabt ? s.cardId === cardIdFromDabt : false) ||
          s.studentId === normalized ||
          s.id === normalized
      );
      if (!student) return prev;
      if (student.isPresent) {
        wasDuplicate = true;
        return prev;
      }
      matchedStudent = true;

      // Show scanned name
      const studentName = locale === 'ar' ? student.nameAr : student.nameEn;
      setLastScannedName(studentName);
      setShowScanFlash(true);
      setTimeout(() => setShowScanFlash(false), 1200);

      // Add to session (offline-first)
      if (session) {
        addSessionScan({
          studentId: student.id,
          studentName,
          studentGrade: student.grade,
          studentSection: student.section,
          classStartTime: new Date(), // TODO: get from schedule
        }).catch(err => {
          console.error('Failed to add scan to session:', err);
        });
      }

      // In multi mode, add scan position indicator
      if (scanMode === 'multi' && position) {
        const scanId = `${normalized}-${Date.now()}`;
        setScanPositions(prev => [...prev, { id: scanId, x: position.x, y: position.y, name: studentName }]);
        // Remove after animation
        setTimeout(() => {
          setScanPositions(prev => prev.filter(p => p.id !== scanId));
        }, 2000);
      }

      // Haptic feedback (single vibration to avoid duplicate)
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }

      // Play success beep sound (single beep)
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 880; // A5 note
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.08);
      } catch (error) {
        // Silently fail if audio not supported
      }

      return prev.map(s =>
        (
          s.studentId === lookupValue ||
          s.id === lookupValue ||
          s.cardToken === normalized ||
          (cardIdFromDabt ? s.cardId === cardIdFromDabt : false) ||
          s.studentId === normalized ||
          s.id === normalized
        )
          ? { ...s, isPresent: true, scannedAt: new Date().toISOString() }
          : s
      );
    });

    if (!matchedStudent || wasDuplicate) {
      const message = wasDuplicate
        ? (locale === 'ar' ? 'تم تسجيل هذا الطالب مسبقاً' : 'Student already scanned')
        : (locale === 'ar' ? 'تم اكتشاف QR لكنه ليس ضمن قائمة هذا الصف' : 'QR detected, but not in this class list');
      setUnknownScanMessage(message);
      setShowUnknownScanFlash(true);
      setTimeout(() => setShowUnknownScanFlash(false), 1200);
    }
  }, [locale, scanMode, session, addSessionScan]);

  // Process QR data - supports STUDENT:{ID} plus other known formats.
  const handleQRData = useCallback((data: string, position?: { x: number; y: number }) => {
    const normalizedRaw = String(data || '').trim();
    if (!normalizedRaw) return;

    // Always show a decode confirmation when any QR payload is recognized by decoder.
    setShowDetectedFlash(true);
    setTimeout(() => setShowDetectedFlash(false), 220);

    // Explicit support for STUDENT:{ID} (or STUDENT:{ID}:{token})
    if (normalizedRaw.startsWith('STUDENT:')) {
      const rest = normalizedRaw.replace('STUDENT:', '');
      const idStr = rest.split(':')[0];
      if (idStr) {
        handleScan(idStr, position);
        return;
      }
    }

    // Explicit support for canonical printed card QR: DABT:CARD:{card_id}
    if (normalizedRaw.startsWith('DABT:CARD:')) {
      const cardId = normalizedRaw.replace('DABT:CARD:', '').trim();
      if (cardId) {
        handleScan(normalizedRaw, position); // keep full payload for matching logic
        return;
      }
    }

    // Shared parser also supports CARD-, JSON, RASID, numeric/UUID.
    const extracted = extractStudentId(normalizedRaw);
    if (extracted) {
      handleScan(extracted, position);
      return;
    }

    // Try as plain number (student ID directly)
    const num = parseInt(normalizedRaw, 10);
    if (!isNaN(num)) {
      handleScan(normalizedRaw, position);
      return;
    }
  }, [handleScan]);

  const { 
    cameraReady, 
    cameraError, 
    metrics, 
    torchSupported, 
    torchEnabled, 
    toggleTorch,
    lowLight,
    corners,
  } = useProductionQRScanner(videoRef, cameraEnabled && !mainScannerDisabled, handleQRData, scanMode);

  // Handle marking student present from list
  const handleMarkPresent = useCallback((studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (student) handleScan(student.studentId);
  }, [students, handleScan]);

  // Handle done - save attendance
  const handleDone = async () => {
    try {
      setIsSaving(true);
      
      // Close session (auto-syncs if online, queues if offline)
      await closeSession();

      setShowSuccess(true);
      setTimeout(() => router.back(), 1500);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save attendance');
      setShowError(true);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle back with unsaved changes warning
  const handleBack = () => {
    if (presentCount > 0) {
      const msg = locale === 'ar'
        ? `لقد قمت بمسح ${presentCount} طالب. هل تريد الخروج بدون حفظ؟`
        : `You have scanned ${presentCount} student${presentCount !== 1 ? 's' : ''}. Exit without saving?`;
      if (!window.confirm(msg)) return;
    }
    router.back();
  };

  const isSingleMode = scanMode === 'single';

  // Loading state - only wait for students, not translations
  if (isLoadingStudents) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-white/50 font-medium">
            {locale === 'ar' ? 'جاري تحميل الطلاب...' : 'Loading students...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 relative overflow-hidden flex flex-col">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className={`relative z-30 transition-all duration-500 ${isSingleMode ? 'absolute top-0 left-0 right-0' : ''}`}>
        <div className="bg-zinc-950/80 backdrop-blur-2xl border-b border-white/[0.06]">
          <div className="px-5 py-3.5 flex items-center justify-between">
            {/* Left: back + info */}
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleBack}
                className="w-9 h-9 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.08] hover:bg-white/[0.12] flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-[18px] h-[18px] text-white/80" />
              </motion.button>
              <div>
                <h1 className="text-[15px] font-semibold text-white tracking-tight">
                  {locale === 'ar' ? 'مسح الحضور' : 'Attendance'}
                </h1>
                {grade && section && (
                  <p className="text-[11px] text-white/40 font-medium">
                    {locale === 'ar' ? `الصف ${grade} - ${section}` : `Grade ${grade} - ${section}`}
                    {subject && ` · ${decodeURIComponent(subject)}`}
                  </p>
                )}
              </div>
            </div>

            {/* Right: counter */}
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-[22px] font-bold text-white tabular-nums leading-none">
                  {presentCount}<span className="text-white/30">/{totalCount}</span>
                </p>
                <p className="text-[10px] text-white/40 font-medium mt-0.5">
                  {locale === 'ar' ? 'تم المسح' : 'scanned'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Camera Viewport ────────────────────────────────────── */}
      <div className={`relative flex-1 transition-all duration-500 ${
        isSingleMode ? 'absolute inset-0' : 'mx-4 mt-4 mb-2 rounded-2xl overflow-hidden'
      }`}>
        {/* Video element */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
          autoPlay
          webkit-playsinline="true"
        />

        {/* Camera not ready overlay */}
        {!cameraReady && !cameraError && (
          <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-white/40 font-medium">
                {locale === 'ar' ? 'جاري تشغيل الكاميرا...' : 'Starting camera...'}
              </p>
            </div>
          </div>
        )}

        {/* Camera error */}
        {cameraError && (
          <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
            <div className="text-center px-8">
              <VideoOff className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <p className="text-sm text-white/50 font-medium mb-3">{cameraError}</p>
              <button
                onClick={() => { 
                  setCameraEnabled(false); 
                  setTimeout(() => setCameraEnabled(true), 100); 
                }}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
              >
                {locale === 'ar' ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          </div>
        )}

        {/* Scan frame overlay */}
        {cameraReady && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Single mode: centered scanner frame with scan line */}
            {isSingleMode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-56 h-56 relative">
                  {/* Animated corners */}
                  {corners.length > 0 ? (
                    // Success corners (green)
                    <>
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-400 rounded-tl-lg" 
                      />
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-400 rounded-tr-lg" 
                      />
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-400 rounded-bl-lg" 
                      />
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-400 rounded-br-lg" 
                      />
                    </>
                  ) : (
                    // Default corners (white)
                    <>
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white/60 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white/60 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white/60 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white/60 rounded-br-lg" />
                    </>
                  )}

                  {/* Scan line */}
                  <motion.div
                    className="absolute left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent"
                    animate={{ top: ['10%', '90%', '10%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
              </div>
            )}

            {/* Multi mode: dynamic scan frames at QR code positions */}
            {!isSingleMode && (
              <AnimatePresence>
                {scanPositions.map((pos) => (
                  <motion.div
                    key={pos.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.2 }}
                    transition={{ duration: 0.3 }}
                    className="absolute"
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <div className="w-32 h-32 relative">
                      {/* Corner brackets */}
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-emerald-400 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-emerald-400 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-emerald-400 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-emerald-400 rounded-br-lg" />
                      
                      {/* Checkmark */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                          className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center"
                        >
                          <UserCheck className="w-5 h-5 text-white" />
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}

            {/* Darkened edges for non-single mode */}
            {!isSingleMode && (
              <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.5)]" />
            )}
          </div>
        )}

        {/* Scan flash overlay */}
        <AnimatePresence>
          {showScanFlash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div className="absolute inset-0 bg-emerald-500/15" />
              <div className="absolute bottom-20 left-0 right-0 flex justify-center">
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-5 py-2.5 rounded-full bg-emerald-500/90 backdrop-blur-xl shadow-lg shadow-emerald-500/30"
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-white" />
                    <span className="text-sm font-semibold text-white">{lastScannedName}</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generic QR-decoded pulse (any QR payload) */}
        <AnimatePresence>
          {showDetectedFlash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div className="absolute inset-0 bg-cyan-400/10" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unknown/duplicate scan feedback */}
        <AnimatePresence>
          {showUnknownScanFlash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div className="absolute inset-0 bg-amber-500/12" />
              <div className="absolute bottom-20 left-0 right-0 flex justify-center">
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-5 py-2.5 rounded-full bg-amber-500/90 backdrop-blur-xl shadow-lg shadow-amber-500/30"
                >
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-white" />
                    <span className="text-sm font-semibold text-white">{unknownScanMessage}</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats overlay (only in single/fullscreen mode) */}
        {isSingleMode && cameraReady && (
          <>
            <div className="absolute top-20 left-4 right-4 z-10">
              <div className="bg-black/40 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-3">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs text-white/50">{locale === 'ar' ? 'حاضر' : 'Present'}</span>
                    <span className="text-sm font-bold">{presentCount}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{rate}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <UserX className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-xs text-white/50">{locale === 'ar' ? 'غائب' : 'Absent'}</span>
                    <span className="text-sm font-bold">{absentCount}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Performance metrics HUD */}
            <div className="absolute top-36 left-4 z-10">
              <div className="bg-black/30 backdrop-blur-xl border border-white/[0.06] rounded-xl px-2.5 py-1.5">
                <div className="flex items-center gap-3 text-[10px] text-white/40 font-mono">
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>{metrics.fps} FPS</span>
                  </div>
                  <div>{metrics.decodeMs}ms</div>
                  <div>{metrics.hitRate}%</div>
                </div>
              </div>
            </div>
            
            {/* Torch button */}
            {torchSupported && (
              <div className="absolute top-20 right-4 z-10 pointer-events-auto">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleTorch}
                  className={`w-12 h-12 rounded-full backdrop-blur-xl border flex items-center justify-center transition-all ${
                    torchEnabled
                      ? 'bg-yellow-500/90 border-yellow-400/50 shadow-lg shadow-yellow-500/30'
                      : 'bg-black/40 border-white/[0.08] hover:bg-black/60'
                  }`}
                >
                  <Flashlight className={`w-5 h-5 ${torchEnabled ? 'text-white' : 'text-white/60'}`} />
                </motion.button>
              </div>
            )}
            
            {/* Low light warning */}
            {lowLight && !torchEnabled && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-36 right-4 z-10"
              >
                <div className="bg-yellow-500/90 backdrop-blur-xl border border-yellow-400/50 rounded-xl px-3 py-2 shadow-lg">
                  <div className="flex items-center gap-2">
                    <Flashlight className="w-3.5 h-3.5 text-white" />
                    <span className="text-[11px] font-medium text-white">
                      {locale === 'ar' ? 'إضاءة منخفضة' : 'Low light'}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* ── Stats bar (non-single mode) ─────────────────────── */}
      {!isSingleMode && (
        <div className="relative z-10 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-white/50">{locale === 'ar' ? 'حاضر' : 'Present'}</span>
                <span className="text-sm font-bold text-white">{presentCount}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-xs font-medium text-white/50">{locale === 'ar' ? 'غائب' : 'Absent'}</span>
                <span className="text-sm font-bold text-white">{absentCount}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold text-white">{rate}%</span>
              {/* Progress ring */}
              <svg className="w-7 h-7 -rotate-90" viewBox="0 0 28 28">
                <circle cx="14" cy="14" r="11" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" />
                <circle
                  cx="14" cy="14" r="11"
                  fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray={`${rate * 0.691} 69.1`}
                  className="transition-all duration-700"
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ── Bottom Dock ────────────────────────────────────────── */}
      <div className={`relative z-30 pb-safe ${isSingleMode ? 'absolute bottom-0 left-0 right-0' : ''}`}>
        <div className="px-4 pb-4">
          <div className={`rounded-2xl p-3 ${
            isSingleMode
              ? 'bg-black/50 backdrop-blur-2xl border border-white/[0.08]'
              : 'bg-white/[0.04] backdrop-blur-xl border border-white/[0.06]'
          }`}>
            {/* Mode switcher row */}
            <div className="flex items-center justify-center mb-3">
              <AttendanceModeSwitcher
                currentMode={scanMode}
                onModeChange={setScanMode}
                locale={locale}
              />
            </div>

            {/* Action buttons row */}
            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setMainScannerDisabled(true); // Disable main scanner first
                  setShowStudentList(true);
                }}
                className="flex-1 h-12 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] border border-white/[0.06] text-white font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Users className="w-4 h-4 text-white/60" />
                <span className="text-[13px]">{locale === 'ar' ? 'القائمة' : 'List'}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/[0.08] text-[11px] font-semibold text-white/50 tabular-nums">
                  {presentCount}/{totalCount}
                </span>
              </motion.button>
              <AttendanceDoneButton
                presentCount={presentCount}
                totalCount={totalCount}
                onDone={handleDone}
                locale={locale}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Student List Sheet ─────────────────────────────────── */}
      <AttendanceStudentList
        students={students}
        presentCount={presentCount}
        absentCount={absentCount}
        isOpen={showStudentList}
        onClose={() => {
          setShowStudentList(false);
          setMainScannerDisabled(false); // Re-enable main scanner
        }}
        onMarkPresent={handleMarkPresent}
      />

      {/* ── Success overlay ────────────────────────────────────── */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-zinc-900 border border-white/[0.08] rounded-2xl p-8 shadow-2xl text-center max-w-xs mx-4"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">
                {locale === 'ar' ? 'تم الحفظ' : 'Saved'}
              </h3>
              <p className="text-sm text-white/40">
                {locale === 'ar'
                  ? `${presentCount} حاضر · ${absentCount} غائب`
                  : `${presentCount} present · ${absentCount} absent`}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Error toast ────────────────────────────────────────── */}
      <AnimatePresence>
        {showError && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-28 left-4 right-4 z-50"
          >
            <div className="bg-red-500/90 backdrop-blur-xl text-white rounded-xl p-3.5 shadow-2xl flex items-center justify-between max-w-sm mx-auto">
              <p className="text-sm font-medium">{errorMessage}</p>
              <button
                onClick={() => setShowError(false)}
                className="text-white/70 hover:text-white ml-3 flex-shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Offline Indicator ──────────────────────────────────── */}
      <OfflineIndicator />
    </div>
  );
}

export default function AttendanceScannerPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center bg-zinc-950">
        <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
      </div>
    }>
      <AttendanceScannerContent />
    </Suspense>
  );
}
