'use client';

/**
 * Student Status Checker (Hallway Checker)
 * Check if students should be where they are
 */

import { useState } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { CheckCircle2, XCircle, AlertTriangle, Clock, MapPin, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface StatusCheck {
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  checkedAt: Date;
  currentStatus: 'in_class' | 'on_exit' | 'with_health_card' | 'unauthorized';
  shouldBeInClass: boolean;
  message: string;
  messageAr: string;
  exitDetails?: {
    destination: string;
    destinationAr: string;
    expectedReturnAt: string;
    isOverdue: boolean;
    minutesRemaining: number;
  };
  healthCardDetails?: {
    conditionType: string;
    allowBathroomAnyTime: boolean;
  };
}

export function StudentCheckClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checks, setChecks] = useState<StatusCheck[]>([]);

  const handleScan = async (result: ScanResult) => {
    setIsProcessing(true);

    try {
      const response = await fetch('/api/scanner/student-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: result.qrPayload,
        }),
      });

      const data = await response.json();

      if (data.ok && data.student && data.status) {
        const check: StatusCheck = {
          studentId: data.student.id,
          studentName: data.student.name,
          studentNameAr: data.student.nameAr,
          className: data.student.className,
          photoUrl: data.student.photoUrl,
          checkedAt: new Date(),
          currentStatus: data.status.currentStatus,
          shouldBeInClass: data.status.shouldBeInClass,
          message: data.message,
          messageAr: data.messageAr,
          exitDetails: data.status.exitDetails,
          healthCardDetails: data.status.healthCardDetails,
        };

        setChecks((prev) => [check, ...prev]);
      } else {
        // Error case
        const errorCheck: StatusCheck = {
          studentId: data.student.id,
          studentName: data.student.name,
          studentNameAr: data.student.nameAr,
          className: data.student.className,
          photoUrl: data.student.photoUrl,
          checkedAt: new Date(),
          currentStatus: 'unauthorized',
          shouldBeInClass: true,
          message: data.message || 'Failed to check status',
          messageAr: data.messageAr || 'فشل في التحقق من الحالة',
        };

        setChecks((prev) => [errorCheck, ...prev]);
      }
    } catch (error) {

      console.error('Status check error:', error);
      
      const errorCheck: StatusCheck = {
        studentId: 0,
        studentName: 'Error',
        studentNameAr: 'خطأ',
        className: '',
        checkedAt: new Date(),
        currentStatus: 'unauthorized',
        shouldBeInClass: true,
        message: 'Failed to process scan',
        messageAr: 'فشل في معالجة المسح',
      };

      setChecks((prev) => [errorCheck, ...prev]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const authorizedCount = checks.filter((c) => !c.shouldBeInClass).length;
  const unauthorizedCount = checks.filter((c) => c.shouldBeInClass).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Student Status Checker</h1>
              <p className="text-lg text-gray-600 font-arabic">فحص حالة الطالب</p>
            </div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{authorizedCount}</div>
              <div className="text-xs text-green-700">Authorized</div>
              <div className="text-xs text-green-700 font-arabic">مصرح</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-600">{unauthorizedCount}</div>
              <div className="text-xs text-red-700">Should Be in Class</div>
              <div className="text-xs text-red-700 font-arabic">يجب أن يكون في الفصل</div>
            </div>
          </div>
        </div>
      </div>

      {/* Checks List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {checks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No checks yet</p>
              <p className="font-arabic">لا توجد فحوصات بعد</p>
            </div>
          ) : (
            checks.map((check, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  !check.shouldBeInClass
                    ? 'border-green-200 bg-green-50/50'
                    : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Status Icon */}
                  <div className="flex-shrink-0">
                    {!check.shouldBeInClass ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    ) : (
                      <XCircle className="w-8 h-8 text-red-600" />
                    )}
                  </div>

                  {/* Student Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      {check.photoUrl && (
                        <img
                          src={check.photoUrl}
                          alt={check.studentName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{check.studentName}</h3>
                        <p className="text-sm text-gray-600 font-arabic">{check.studentNameAr}</p>
                        {check.className && (
                          <p className="text-xs text-gray-500">{check.className}</p>
                        )}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="mt-2 flex items-center gap-2">
                      {check.currentStatus === 'on_exit' && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                          <MapPin className="w-3 h-3" />
                          On Exit
                        </span>
                      )}
                      {check.currentStatus === 'with_health_card' && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          <Heart className="w-3 h-3" />
                          Health Card
                        </span>
                      )}
                      {check.currentStatus === 'unauthorized' && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                          <AlertTriangle className="w-3 h-3" />
                          Unauthorized
                        </span>
                      )}
                    </div>

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{check.message}</p>
                      <p className="text-gray-600 font-arabic">{check.messageAr}</p>
                    </div>

                    {/* Exit Details */}
                    {check.exitDetails && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-900">
                            {check.exitDetails.destination}
                          </span>
                          <span className="text-blue-700 font-arabic">
                            {check.exitDetails.destinationAr}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm mt-1">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className={check.exitDetails.isOverdue ? 'text-red-600 font-semibold' : 'text-blue-700'}>
                            {check.exitDetails.isOverdue
                              ? `Overdue by ${Math.abs(check.exitDetails.minutesRemaining)} minutes`
                              : `${check.exitDetails.minutesRemaining} minutes remaining`}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Health Card Details */}
                    {check.healthCardDetails && (
                      <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <Heart className="w-4 h-4 text-purple-600" />
                          <span className="font-medium text-purple-900">
                            {check.healthCardDetails.conditionType}
                          </span>
                        </div>
                        {check.healthCardDetails.allowBathroomAnyTime && (
                          <p className="text-xs text-purple-700 mt-1">
                            Allowed bathroom access anytime
                          </p>
                        )}
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="mt-2 text-xs text-gray-500">
                      {check.checkedAt.toLocaleTimeString()}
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
          title="Check Student Status"
          titleAr="تحقق من حالة الطالب"
          subtitle="Scan to see if student should be in class"
          subtitleAr="امسح لمعرفة ما إذا كان يجب أن يكون الطالب في الفصل"
          showCloseButton={true}
        />
      )}

      {/* Reopen Scanner Button */}
      {!isScanning && (
        <button
          onClick={() => setIsScanning(true)}
          className="fixed bottom-6 right-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg transition-colors flex items-center gap-2"
        >
          <AlertTriangle className="w-5 h-5" />
          <span>Check Student</span>
        </button>
      )}
    </div>
  );
}
