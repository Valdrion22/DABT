'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, UserCheck, UserX, Search, QrCode, Clock, TrendingUp, Award, AlertCircle, ArrowLeft } from 'lucide-react';

// Define AttendanceStudent type locally since it's not exported from scanner-client
interface AttendanceStudent {
  id: string;
  personId: number;
  nameEn: string;
  nameAr: string;
  studentId: string;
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
  locale: 'en' | 'ar';
}

type FilterMode = 'all' | 'present' | 'absent';

// QR Scanner Hook
function useQRScanner(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onScan: (data: string) => void,
) {
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);
  const readerRef = useRef<any>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      try {
        setCameraReady(false);
        setCameraError(null);

        // Wait for mounted video element before starting camera.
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

        const { BrowserQRCodeReader } = await import('@zxing/library');
        const reader = new BrowserQRCodeReader();
        readerRef.current = reader;

        if (cancelled) return;

        // Use decodeFromConstraints with video element
        const controls = await (reader as any).decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1920, max: 1920 },
              height: { ideal: 1080, max: 1080 },
              frameRate: { ideal: 30, max: 30 },
            },
          },
          videoElement,
          (result: any, err: any) => {
            if (cancelled) return;
            if (result) {
              setCameraReady(true);
              const text = result.getText();
              const now = Date.now();
              if (text === lastScanRef.current && now - lastScanTimeRef.current < 2000) return;
              lastScanRef.current = text;
              lastScanTimeRef.current = now;
              onScan(text);
            }
          },
        );

        if (!cancelled) setCameraReady(true);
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
      if (readerRef.current) {
        readerRef.current.reset();
        readerRef.current = null;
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
  locale,
}: AttendanceStudentListProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [scanningStudent, setScanningStudent] = useState<AttendanceStudent | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isRTL = locale === 'ar';

  // Handle QR scan
  const handleQRData = (data: string) => {
    if (!scanningStudent) return;
    
    // Try to parse as JSON { person_id: ... }
    try {
      const parsed = JSON.parse(data);
      if (parsed.person_id && Number(parsed.person_id) === scanningStudent.personId) {
        onMarkPresent(scanningStudent.id);
        setScanningStudent(null);
        setCameraEnabled(false);
        return;
      }
    } catch {}
    
    // Try as plain number
    const num = parseInt(data, 10);
    if (!isNaN(num) && num === scanningStudent.personId) {
      onMarkPresent(scanningStudent.id);
      setScanningStudent(null);
      setCameraEnabled(false);
      return;
    }
    
    // Try URL with person_id param
    try {
      const url = new URL(data);
      const pid = url.searchParams.get('person_id') || url.searchParams.get('id');
      if (pid && Number(pid) === scanningStudent.personId) {
        onMarkPresent(scanningStudent.id);
        setScanningStudent(null);
        setCameraEnabled(false);
        return;
      }
    } catch {}
  };

  const { cameraReady, cameraError } = useQRScanner(videoRef, cameraEnabled, handleQRData);

  // Start scanning for a student
  const handleStartScan = (student: AttendanceStudent) => {
    setScanningStudent(student);
    setCameraEnabled(true);
    setExpandedStudentId(null);
  };

  // Cancel scanning
  const handleCancelScan = () => {
    setScanningStudent(null);
    setCameraEnabled(false);
  };

  // Filter students based on mode and search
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

  const handleStudentClick = (studentId: string) => {
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
    } else {
      setExpandedStudentId(studentId);
    }
  };

  const handleMarkPresentClick = (student: AttendanceStudent) => {
    handleStartScan(student);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={scanningStudent ? undefined : onClose}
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
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={handleCancelScan}
                        className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                      >
                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                      </motion.button>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          {isRTL ? `مسح بطاقة ${scanningStudent.nameAr}` : `Scan ${scanningStudent.nameEn}'s Card`}
                        </h2>
                        <p className="text-xs text-gray-500">
                          {isRTL ? 'ضع البطاقة أمام الكاميرا' : 'Place card in front of camera'}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCancelScan}
                      className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-semibold text-gray-700 transition-colors"
                    >
                      {isRTL ? 'إلغاء' : 'Cancel'}
                    </motion.button>
                  </div>
                </div>

                {/* Camera Viewport */}
                <div className="flex-1 relative bg-gray-100 min-h-[400px]">
                  <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover rounded-b-3xl"
                    playsInline
                    muted
                    autoPlay
                  />

                  {/* Camera not ready */}
                  {!cameraReady && !cameraError && (
                    <div className="absolute inset-0 bg-white flex items-center justify-center rounded-b-3xl">
                      <div className="text-center">
                        <div className="w-12 h-12 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-sm text-gray-600 font-medium">
                          {isRTL ? 'جاري تشغيل الكاميرا...' : 'Starting camera...'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Camera error */}
                  {cameraError && (
                    <div className="absolute inset-0 bg-white flex items-center justify-center rounded-b-3xl">
                      <div className="text-center px-8">
                        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                          <AlertCircle className="w-8 h-8 text-red-600" />
                        </div>
                        <p className="text-sm text-gray-700 font-medium mb-2">{cameraError}</p>
                        <button
                          onClick={() => {
                            setCameraEnabled(false);
                            setTimeout(() => setCameraEnabled(true), 100);
                          }}
                          className="text-sm text-purple-600 font-semibold hover:text-purple-700 transition-colors"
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
                          {/* Corner brackets - Purple brand color */}
                          <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-purple-600 rounded-tl-2xl" />
                          <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-purple-600 rounded-tr-2xl" />
                          <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-purple-600 rounded-bl-2xl" />
                          <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-purple-600 rounded-br-2xl" />

                          {/* Scan line */}
                          <motion.div
                            className="absolute left-4 right-4 h-[2px] bg-gradient-to-r from-transparent via-purple-600 to-transparent"
                            animate={{ top: ['15%', '85%', '15%'] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        </div>
                      </div>

                      {/* Instruction text */}
                      <div className="absolute bottom-8 left-0 right-0 flex justify-center px-4">
                        <div className="px-6 py-3 rounded-2xl bg-white/95 backdrop-blur-xl shadow-lg border border-gray-200">
                          <p className="text-sm font-semibold text-gray-900 text-center">
                            {isRTL ? 'ضع رمز QR في المربع' : 'Place QR code in the frame'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Student Info Footer */}
                <div className="px-6 py-4 bg-white border-t border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-7 h-7 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-lg truncate">
                        {scanningStudent[isRTL ? 'nameAr' : 'nameEn']}
                      </p>
                      <p className="text-sm text-gray-500">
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
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </motion.button>
              </div>
              
              {/* Quick stats cards */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200">
                  <div className="flex items-center gap-2 mb-1">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs text-emerald-600 font-medium">
                      {isRTL ? 'حاضر' : 'Present'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
                </div>
                
                <div className="bg-red-50 rounded-xl p-3 border border-red-200">
                  <div className="flex items-center gap-2 mb-1">
                    <UserX className="w-4 h-4 text-red-600" />
                    <span className="text-xs text-red-600 font-medium">
                      {isRTL ? 'غائب' : 'Absent'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-red-700">{absentCount}</p>
                </div>
                
                <div className="bg-purple-50 rounded-xl p-3 border border-purple-200">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                    <span className="text-xs text-purple-600 font-medium">
                      {isRTL ? 'النسبة' : 'Rate'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-purple-700">
                    {Math.round((presentCount / students.length) * 100)}%
                  </p>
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

            {/* Student List */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {filteredStudents.map((student, index) => {
                    const isExpanded = expandedStudentId === student.id;
                    const isAbsent = !student.isPresent;

                    return (
                      <motion.div
                        key={student.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.02 }}
                        className="relative"
                      >
                        {/* Student Card */}
                        <motion.button
                          layout
                          onClick={() => handleStudentClick(student.id)}
                          disabled={!isAbsent}
                          className={`
                            w-full p-4 rounded-xl text-left transition-all relative overflow-hidden
                            ${
                              student.isPresent
                                ? 'bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-2 border-emerald-200'
                                : 'bg-white border-2 border-gray-200 hover:border-purple-300 hover:shadow-md'
                            }
                            ${isExpanded ? 'shadow-xl ring-2 ring-purple-500 ring-offset-2' : ''}
                          `}
                        >
                          {/* Gradient overlay for present students */}
                          {student.isPresent && (
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
                          )}
                          
                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3 flex-1">
                              {/* Status Icon */}
                              <div
                                className={`
                                w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all
                                ${
                                  student.isPresent
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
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
                                  {student.isPresent && (
                                    <>
                                      <span className="text-gray-300">•</span>
                                      <div className="flex items-center gap-1 text-emerald-600">
                                        <Clock className="w-3 h-3" />
                                        <span className="text-xs font-medium">
                                          {student.scannedAt && new Date(String(student.scannedAt)).toLocaleTimeString(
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

                            {/* Status badge */}
                            {student.isPresent ? (
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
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
                        </motion.button>

                        {/* Expanded Actions */}
                        <AnimatePresence>
                          {isExpanded && isAbsent && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 space-y-2">
                                <motion.button
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleMarkPresentClick(student)}
                                  className="w-full h-14 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-purple-500/40 transition-all relative overflow-hidden group"
                                >
                                  {/* Shimmer effect */}
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                                  
                                  <QrCode className="w-6 h-6 relative z-10" />
                                  <span className="relative z-10">
                                    {isRTL ? 'مسح QR لتعليم حاضر' : 'Scan QR to Mark Present'}
                                  </span>
                                </motion.button>
                                
                                {/* Info text */}
                                <p className="text-xs text-center text-gray-500 px-4">
                                  {isRTL 
                                    ? 'سيتم فتح الماسح الضوئي لتأكيد حضور الطالب'
                                    : 'Scanner will open to confirm student presence'}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Empty State */}
                {filteredStudents.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 font-medium">
                      {isRTL ? 'لا توجد نتائج' : 'No results found'}
                    </p>
                  </motion.div>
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
