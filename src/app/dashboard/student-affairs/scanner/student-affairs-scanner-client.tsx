'use client';

/**
 * Student Affairs Scanner
 * Full-featured scanner for student affairs staff
 * Handles referrals and arrivals
 */

import { useState } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { UserCheck, UserPlus, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ReferralRecord {
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  recordedAt: Date;
  action: 'create' | 'arrival';
  message: string;
  messageAr: string;
  referralId?: string;
  reason?: string;
}

export function StudentAffairsScannerClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [records, setRecords] = useState<ReferralRecord[]>([]);
  const [mode, setMode] = useState<'create' | 'arrival'>('create');
  const [reason, setReason] = useState('');

  const handleScan = async (result: ScanResult) => {
    setIsProcessing(true);

    try {
      if (mode === 'create') {
        if (!reason.trim()) {
          alert('Please enter a reason for the referral');
          setIsProcessing(false);
          return;
        }

        // Create referral
        const response = await fetch('/api/scanner/referral', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            rawPayload: result.qrPayload,
            reason,
          }),
        });

        const data = await response.json();

        if (data.ok && data.student && data.referral) {
          const record: ReferralRecord = {
            studentId: data.student.id,
            studentName: data.student.name,
            studentNameAr: data.student.nameAr,
            className: data.student.className,
            photoUrl: data.student.photoUrl,
            recordedAt: new Date(),
            action: 'create',
            message: data.message,
            messageAr: data.messageAr,
            referralId: data.referral.id,
            reason,
          };

          setRecords((prev) => [record, ...prev]);
          setReason(''); // Clear reason after successful scan
        }
      } else {
        // Record arrival
        const response = await fetch('/api/scanner/referral', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'arrival',
            rawPayload: result.qrPayload,
          }),
        });

        const data = await response.json();

        if (data.ok && data.student) {
          const record: ReferralRecord = {
            studentId: data.student.id,
            studentName: data.student.name,
            studentNameAr: data.student.nameAr,
            className: data.student.className,
            photoUrl: data.student.photoUrl,
            recordedAt: new Date(),
            action: 'arrival',
            message: data.message,
            messageAr: data.messageAr,
            referralId: data.referral?.id,
          };

          setRecords((prev) => [record, ...prev]);
        }
      }
    } catch (error) {
      console.error('Student affairs scanner error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const createCount = records.filter((r) => r.action === 'create').length;
  const arrivalCount = records.filter((r) => r.action === 'arrival').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Student Affairs Scanner</h1>
              <p className="text-lg text-gray-600 font-arabic">ماسح شؤون الطلاب</p>
            </div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>

          {/* Mode Selector */}
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setMode('create')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                mode === 'create'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <UserPlus className="w-4 h-4" />
                <span className="text-sm font-medium">Create Referral</span>
              </div>
              <div className="text-xs font-arabic">إنشاء إحالة</div>
            </button>
            <button
              onClick={() => setMode('arrival')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                mode === 'arrival'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span className="text-sm font-medium">Record Arrival</span>
              </div>
              <div className="text-xs font-arabic">تسجيل الوصول</div>
            </button>
          </div>

          {/* Reason Input (only for create mode) */}
          {mode === 'create' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Referral / سبب الإحالة
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for referral..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>
          )}

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="bg-indigo-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-indigo-600">{createCount}</div>
              <div className="text-xs text-indigo-700">Referrals Created</div>
              <div className="text-xs text-indigo-700 font-arabic">إحالات تم إنشاؤها</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{arrivalCount}</div>
              <div className="text-xs text-green-700">Arrivals Recorded</div>
              <div className="text-xs text-green-700 font-arabic">وصول تم تسجيله</div>
            </div>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No records yet</p>
              <p className="font-arabic">لا توجد سجلات بعد</p>
            </div>
          ) : (
            records.map((record, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  record.action === 'create'
                    ? 'border-indigo-200 bg-indigo-50/50'
                    : 'border-green-200 bg-green-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {record.action === 'create' ? (
                      <UserPlus className="w-8 h-8 text-indigo-600" />
                    ) : (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    )}
                  </div>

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

                    {/* Action Badge */}
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                          record.action === 'create'
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {record.action === 'create' ? (
                          <>
                            <UserPlus className="w-3 h-3" />
                            Referral Created
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3 h-3" />
                            Arrival Recorded
                          </>
                        )}
                      </span>
                    </div>

                    {/* Reason (for create action) */}
                    {record.action === 'create' && record.reason && (
                      <div className="mt-2 p-3 bg-indigo-50 rounded-lg">
                        <p className="text-sm font-medium text-indigo-900 mb-1">Reason:</p>
                        <p className="text-sm text-indigo-700">{record.reason}</p>
                      </div>
                    )}

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{record.message}</p>
                      <p className="text-gray-600 font-arabic">{record.messageAr}</p>
                    </div>

                    {/* Referral ID */}
                    {record.referralId && (
                      <div className="mt-2 text-xs text-gray-500">
                        Referral ID: {record.referralId}
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="mt-2 text-xs text-gray-500">
                      {record.recordedAt.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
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
          title={mode === 'create' ? 'Create Referral' : 'Record Arrival'}
          titleAr={mode === 'create' ? 'إنشاء إحالة' : 'تسجيل الوصول'}
          subtitle={mode === 'create' ? 'Scan to create referral' : 'Scan to record arrival'}
          subtitleAr={mode === 'create' ? 'امسح لإنشاء إحالة' : 'امسح لتسجيل الوصول'}
          showCloseButton={true}
        />
      )}

      {/* Scan Button */}
      {!isScanning && (
        <button
          onClick={() => {
            if (mode === 'create' && !reason.trim()) {
              alert('Please enter a reason for the referral first');
              return;
            }
            setIsScanning(true);
          }}
          className={`fixed bottom-6 right-6 px-6 py-3 text-white rounded-full shadow-lg transition-colors flex items-center gap-2 ${
            mode === 'create'
              ? 'bg-indigo-600 hover:bg-indigo-700'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {mode === 'create' ? (
            <UserPlus className="w-5 h-5" />
          ) : (
            <UserCheck className="w-5 h-5" />
          )}
          <span>Scan Student</span>
        </button>
      )}
    </div>
  );
}
