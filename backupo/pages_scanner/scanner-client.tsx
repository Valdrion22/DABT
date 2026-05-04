/**
 * Scanner Client - Production-grade redesign
 * Integrates with existing API and session management
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/hooks/use-language';
import { useTranslation } from '@/lib/i18n';
import { Header } from '@/features/scanner/components/Header';
import { Viewport } from '@/features/scanner/components/Viewport';
import { CornerMarkers } from '@/features/scanner/components/CornerMarkers';
import { CountHud } from '@/features/scanner/components/CountHud';
import { LowLightChip } from '@/features/scanner/components/LowLightChip';
import { TorchButton } from '@/features/scanner/components/TorchButton';
import { MetricsHud } from '@/features/scanner/components/MetricsHud';
import { Instructions } from '@/features/scanner/components/Instructions';
import { Dock } from '@/features/scanner/components/Dock';
import { ModeToggle } from '@/features/scanner/components/ModeToggle';
import { ListButton } from '@/features/scanner/components/ListButton';
import { DoneButton } from '@/features/scanner/components/DoneButton';
import { SavingOverlay } from '@/features/scanner/components/SavingOverlay';
import { SuccessToast } from '@/features/scanner/components/SuccessToast';
import { ErrorToast } from '@/features/scanner/components/ErrorToast';
import { ConfirmExitSheet } from '@/features/scanner/components/ConfirmExitSheet';
import { BenchmarkHUD } from '@/features/scanner/components/BenchmarkHUD';
import { Requesting } from '@/features/scanner/states/Requesting';
import { TapToStart } from '@/features/scanner/states/TapToStart';
import { PermissionDenied } from '@/features/scanner/states/PermissionDenied';
import { HttpsRequired } from '@/features/scanner/states/HttpsRequired';
import { NotSupported } from '@/features/scanner/states/NotSupported';
import { StudentListSheet } from '@/features/scanner/sheets/StudentListSheet';
import { useCamera } from '@/features/scanner/hooks/useCamera';
import { useScanner } from '@/features/scanner/hooks/useScanner';
import { useLowLight } from '@/features/scanner/hooks/useLowLight';
import { useTorch } from '@/features/scanner/hooks/useTorch';
import { useHaptics } from '@/features/scanner/hooks/useHaptics';
import { useScanMetrics } from '@/features/scanner/hooks/useScanMetrics';
import { useStudentRoster, type Student } from '@/features/scanner/hooks/useStudentRoster';
import { getModeConfig, type ScanMode, type ScanType } from '@/features/scanner/lib/mode-config';
import { saveSession, clearSession } from '@/features/scanner/lib/session-storage';
import { announce } from '@/features/scanner/lib/announce';
import '@/features/scanner/tokens.css';

export function ScannerClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const { t } = useTranslation();
  
  // Mode from URL - redirect to mode selection if missing
  const modeParam = searchParams.get('mode');
  
  useEffect(() => {
    if (!modeParam) {
      router.replace('/dashboard/scanner');
    }
  }, [modeParam, router]);
  
  const mode = (modeParam || 'attendance') as ScanMode;
  const config = getModeConfig(mode);
  
  // Class context from URL
  const classContext = {
    grade: searchParams.get('grade'),
    section: searchParams.get('section'),
    subject: searchParams.get('subject'),
    period: searchParams.get('period'),
    sessionId: searchParams.get('sessionId'),
  };
  
  // Use language from translation context
  const locale = language as 'en' | 'ar';
  
  // State
  const [scanType, setScanType] = useState<ScanType>(config.defaultScanType);
  const [showMetrics, setShowMetrics] = useState(false);
  const [showBenchmarkHUD, setShowBenchmarkHUD] = useState(false);
  const [showStudentList, setShowStudentList] = useState(false);
  const [showConfirmExit, setShowConfirmExit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [detectedCorners, setDetectedCorners] = useState<any>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  // Real student roster from Supabase
  const [studentRoster, setStudentRoster] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);

  // Fetch real students using Server Action
  useEffect(() => {
    async function fetchStudents() {
      if (!classContext.grade || !classContext.section) {
        setIsLoadingStudents(false);
        return;
      }

      try {
        // Use query function instead of API route
        const { getStudentsForSession } = await import('@/lib/queries/attendance');
        const { getCurrentUserSchoolId } = await import('@/lib/queries/students');
        
        const schoolId = await getCurrentUserSchoolId();
        const students = await getStudentsForSession(
          schoolId,
          classContext.grade,
          classContext.section,
          classContext.sessionId || undefined
        );

        setStudentRoster(students);
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setIsLoadingStudents(false);
      }
    }

    fetchStudents();
  }, [classContext.grade, classContext.section, classContext.sessionId]);

  // Hooks
  const camera = useCamera();
  const haptics = useHaptics();
  const { isLowLight } = useLowLight(camera.videoRef.current);
  const torch = useTorch(camera.videoRef.current);
  const roster = useStudentRoster(studentRoster);
  
  const scanner = useScanner(
    camera.videoRef.current,
    scanType,
    useCallback((data: string) => {
      // Handle scan
      if (roster.scannedIds.has(data)) {
        setIsDuplicate(true);
        setTimeout(() => setIsDuplicate(false), 200);
        return;
      }

      roster.markPresent(data);
      haptics.tick();
      
      // Simulate corner detection
      setDetectedCorners([
        { x: 20, y: 20 },
        { x: 80, y: 20 },
        { x: 80, y: 80 },
        { x: 20, y: 80 },
      ]);
      setTimeout(() => setDetectedCorners(null), scanType === 'multi' ? 300 : 1000);

      announce(
        `${roster.presentCount + 1} of ${roster.totalCount} scanned`,
        500
      );

      // Navigation for single-scan modes
      if (config.onSuccessfulScan === 'navigate' && config.navigationPattern) {
        const url = config.navigationPattern({ studentId: data });
        router.push(url);
      }
    }, [roster, haptics, scanType, config, router])
  );

  const metrics = useScanMetrics(scanner.metrics, showMetrics);

  // Initialize camera on mount
  useEffect(() => {
    camera.requestCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start scanning when ready
  useEffect(() => {
    if (camera.isReady) {
      scanner.startScanning();
    }
    return () => {
      scanner.stopScanning();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera.isReady]);

  // Save session on changes
  useEffect(() => {
    if (roster.scannedIds.size > 0) {
      saveSession(mode, Array.from(roster.scannedIds));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roster.scannedIds, mode]);

  // Keyboard shortcut: Ctrl+Shift+B to toggle benchmark HUD
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'B') {
        e.preventDefault();
        setShowBenchmarkHUD(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers
  const handleBack = () => {
    if (roster.presentCount > 0) {
      setShowConfirmExit(true);
    } else {
      router.back();
    }
  };

  const handleConfirmExit = () => {
    clearSession();
    router.back();
  };

  const handleDone = async () => {
    setIsSaving(true);
    
    try {
      if (mode === 'attendance') {
        // Convert scanned IDs (person_ids) to numbers
        const scannedPersonIds = Array.from(roster.scannedIds).map(id => parseInt(id, 10));

        // Use API route for attendance
        const response = await fetch('/api/scanner/attendance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: classContext.sessionId,
            personIds: scannedPersonIds,
            grade: classContext.grade,
            section: classContext.section,
            subject: classContext.subject ? decodeURIComponent(classContext.subject) : undefined,
            period: classContext.period ? parseInt(classContext.period) : undefined,
            presentCount: roster.presentCount,
            absentCount: roster.absentCount,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to save attendance');
        }

        setSuccessMessage(`Attendance saved · ${roster.presentCount} present, ${roster.absentCount} absent`);
        setShowSuccessToast(true);
        
        setTimeout(() => {
          clearSession();
          router.back();
        }, 1500);
      } else if (mode === 'exit_return') {
        const exitId = searchParams.get('exitId');
        const qrData = Array.from(roster.scannedIds)[0];

        const response = await fetch('/api/scanner/exit-return', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qrData, exitId }),
        });

        if (!response.ok) {
          const resData = await response.json();
          throw new Error(resData.error || 'Failed to save return');
        }

        setSuccessMessage(locale === 'ar' ? 'تم تسجيل العودة بنجاح' : 'Return marked successfully');
        setShowSuccessToast(true);
        
        setTimeout(() => {
          clearSession();
          router.back();
        }, 1500);
      } else {
        // Other modes
        setSuccessMessage(`${config.titleEn} completed successfully`);
        setShowSuccessToast(true);
        
        setTimeout(() => {
          clearSession();
          router.back();
        }, 1500);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to save. Please try again.');
      setShowErrorToast(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetry = () => {
    setShowErrorToast(false);
    handleDone();
  };

  const torchVisible = torch.isSupported && (isLowLight || torch.isEnabled);

  // Wait for students to load
  if (isLoadingStudents) {
    return (
      <div
        className="relative min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-app)' }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p style={{ color: 'var(--text-secondary)' }}>
            Loading students...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--bg-app)' }}
      data-mode={mode}
    >
      {/* Header */}
      <Header
        mode={mode}
        title={locale === 'ar' ? config.titleAr : config.titleEn}
        onBack={handleBack}
        onMenu={() => {}}
        locale={locale}
      />

      {/* Main content */}
      <div className="flex flex-col items-center px-4 pb-32">
        <Viewport
          videoRef={camera.videoRef}
          cameraState={camera.state}
          isDetecting={detectedCorners !== null}
        >
          {/* Camera states */}
          {camera.state === 'requesting' && <Requesting locale={locale} />}
          {camera.state === 'tap-to-start' && (
            <TapToStart locale={locale} onTap={camera.startVideo} />
          )}
          {camera.state === 'denied' && (
            <PermissionDenied
              locale={locale}
              onRetry={camera.requestCamera}
              onOpenSettings={() => {}}
            />
          )}
          {camera.state === 'https-required' && (
            <HttpsRequired locale={locale} />
          )}
          {camera.state === 'not-supported' && (
            <NotSupported locale={locale} />
          )}

          {/* Viewport overlays (when ready) */}
          {camera.isReady && (
            <>
              <CornerMarkers
                corners={detectedCorners}
                isDuplicate={isDuplicate}
                scanType={scanType}
              />
              <CountHud
                current={roster.presentCount}
                total={roster.totalCount}
                percentage={roster.percentage}
                locale={locale}
              />
              <LowLightChip isVisible={isLowLight} locale={locale} />
              <TorchButton
                isVisible={torchVisible}
                isEnabled={torch.isEnabled}
                onToggle={torch.toggle}
                locale={locale}
              />
              <MetricsHud isVisible={showMetrics} metrics={metrics} />
            </>
          )}
        </Viewport>

        {/* Instructions */}
        {camera.isReady && (
          <Instructions
            text={
              locale === 'ar'
                ? config.instructionsAr
                : config.instructionsEn
            }
            locale={locale}
          />
        )}
      </div>

      {/* Dock */}
      {camera.isReady && (
        <Dock>
          <ModeToggle
            value={scanType}
            onChange={setScanType}
            locale={locale}
          />
          <div className="flex gap-3">
            <div className="flex-1">
              <ListButton
                count={roster.presentCount}
                total={roster.totalCount}
                percentage={roster.percentage}
                onClick={() => setShowStudentList(true)}
                disabled={roster.totalCount === 0}
                locale={locale}
              />
            </div>
            <DoneButton
              onClick={handleDone}
              disabled={roster.presentCount === 0}
              locale={locale}
            />
          </div>
        </Dock>
      )}

      {/* Overlays */}
      <SavingOverlay isVisible={isSaving} locale={locale} />
      <SuccessToast
        isVisible={showSuccessToast}
        message={successMessage}
        locale={locale}
      />
      <ErrorToast
        isVisible={showErrorToast}
        message={errorMessage}
        onRetry={handleRetry}
        locale={locale}
      />
      <ConfirmExitSheet
        isVisible={showConfirmExit}
        scannedCount={roster.presentCount}
        onConfirm={handleConfirmExit}
        onCancel={() => setShowConfirmExit(false)}
        locale={locale}
      />
      <StudentListSheet
        isOpen={showStudentList}
        students={roster.roster}
        presentCount={roster.presentCount}
        absentCount={roster.absentCount}
        percentage={roster.percentage}
        onToggle={roster.togglePresence}
        onSave={() => setShowStudentList(false)}
        onDiscard={() => {
          roster.reset();
          setShowStudentList(false);
        }}
        onClose={() => setShowStudentList(false)}
        locale={locale}
      />

      {/* Benchmark HUD - Ctrl+Shift+B to toggle */}
      <BenchmarkHUD
        visible={showBenchmarkHUD}
        onClose={() => setShowBenchmarkHUD(false)}
      />
    </div>
  );
}
