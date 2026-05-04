'use client';

/**
 * Attendance Scanner Page
 * Teachers scan student QR codes to record attendance
 */

import { useState, useEffect } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { CheckCircle2, XCircle, AlertCircle, Users, Clock, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

interface AttendanceRecord {
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  scannedAt: Date;
  status: 'success' | 'error' | 'duplicate';
  message: string;
  messageAr: string;
}

export function AttendanceScannerClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionInfo, setSessionInfo] = useState({
    grade: '',
    section: '',
    subject: '',
    date: new Date().toISOString().split('T')[0],
  });

  // Get session info from URL params or localStorage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const grade = params.get('grade') || localStorage.getItem('attendance_grade') || '';
    const section = params.get('section') || localStorage.getItem('attendance_section') || '';
    const subject = params.get('subject') || localStorage.getItem('attendance_subject') || '';
    
    setSessionInfo({ grade, section, subject, date: new Date().toISOString().split('T')[0] });
  }, []);

  const handleScan = async (result: ScanResult) => {
    setIsProcessing(true);

    try {
      const response = await fetch('/api/scanner/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: result.qrPayload,
          grade: sessionInfo.grade,
          section: sessionInfo.section,
          subject: sessionInfo.subject,
          sessionId: sessionId,
        }),
      });

      const data = await response.json();

      // Store session ID for subsequent scans
      if (data.data?.sessionId && !sessionId) {
        setSessionId(data.data.sessionId);
      }

      // Add record to list
      const record: AttendanceRecord = {
        studentId: data.student?.id || 0,
        studentName: data.student?.name || 'Unknown',
        studentNameAr: data.student?.nameAr || 'غير معروف',
        className: data.student?.className || '',
        photoUrl: data.student?.photoUrl,
        scannedAt: new Date(),
        status: data.ok ? (data.result === 'already_recorded' ? 'duplicate' : 'success') : 'error',
        message: data.message,
        messageAr: data.messageAr,
      };

      setRecords((prev) => [record, ...prev]);
    } catch (error) {
      console.error('Attendance scan error:', error);
      
      const errorRecord: AttendanceRecord = {
        studentId: 0,
        studentName: 'Error',
        studentNameAr: 'خطأ',
        className: '',
        scannedAt: new Date(),
        status: 'error',
        message: 'Failed to process scan',
        messageAr: 'فشل في معالجة المسح',
      };

      setRecords((prev) => [errorRecord, ...prev]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const successCount = records.filter((r) => r.status === 'success').length;
  const duplicateCount = records.filter((r) => r.status === 'duplicate').length;
  const errorCount = records.filter((r) => r.status === 'error').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Attendance Scanner</h1>
              <p className="text-lg text-gray-600 font-arabic">ماسح الحضور</p>
            </div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>

          {/* Session Info */}
          {(sessionInfo.grade || sessionInfo.section || sessionInfo.subject) && (
            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
              {sessionInfo.grade && sessionInfo.section && (
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{sessionInfo.grade} / {sessionInfo.section}</span>
                </div>
              )}
              {sessionInfo.subject && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{sessionInfo.subject}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(sessionInfo.date).toLocaleDateString()}</span>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{successCount}</div>
              <div className="text-xs text-green-700">Present</div>
              <div className="text-xs text-green-700 font-arabic">حاضر</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-yellow-600">{duplicateCount}</div>
              <div className="text-xs text-yellow-700">Duplicate</div>
              <div className="text-xs text-yellow-700 font-arabic">مكرر</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-600">{errorCount}</div>
              <div className="text-xs text-red-700">Error</div>
              <div className="text-xs text-red-700 font-arabic">خطأ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No scans yet</p>
              <p className="font-arabic">لا توجد عمليات مسح بعد</p>
            </div>
          ) : (
            <AnimatePresence>
            {records.map((record, index) => (
              <motion.div
                key={record.scannedAt.getTime()}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  record.status === 'success'
                    ? 'border-green-200 bg-green-50/50'
                    : record.status === 'duplicate'
                    ? 'border-yellow-200 bg-yellow-50/50'
                    : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Status Icon */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  >
                    {record.status === 'success' ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    ) : record.status === 'duplicate' ? (
                      <AlertCircle className="w-8 h-8 text-yellow-600" />
                    ) : (
                      <XCircle className="w-8 h-8 text-red-600" />
                    )}
                  </motion.div>

                  {/* Student Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      {record.photoUrl && (
                        <img
                          src={record.photoUrl}
                          alt={record.studentName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{record.studentName}</h3>
                        <p className="text-sm text-gray-600 font-arabic">{record.studentNameAr}</p>
                        {record.className && (
                          <p className="text-xs text-gray-500">{record.className}</p>
                        )}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{record.message}</p>
                      <p className="text-gray-600 font-arabic">{record.messageAr}</p>
                    </div>

                    {/* Timestamp */}
                    <p className="mt-1 text-xs text-gray-500">
                      {record.scannedAt.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Scanner */}
      {isScanning && (
        <UniversalScanner
          onScan={handleScan}
          onClose={() => setIsScanning(false)}
          isProcessing={isProcessing}
          pauseAfterScan={true}
          title="Scan Student Card"
          titleAr="امسح بطاقة الطالب"
          subtitle="Position the QR code within the frame"
          subtitleAr="ضع رمز الاستجابة السريعة داخل الإطار"
          showCloseButton={true}
        />
      )}

      {/* Reopen Scanner Button */}
      {!isScanning && (
        <button
          onClick={() => setIsScanning(true)}
          className="fixed bottom-6 right-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-colors flex items-center gap-2"
        >
          <Users className="w-5 h-5" />
          <span>Scan Student</span>
        </button>
      )}
    </div>
  );
}
