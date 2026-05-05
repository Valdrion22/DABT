'use client';

/**
 * Health Card Scanner
 * Check student health privileges (operational only for teachers)
 */

import { useState } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { Heart, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface HealthCheck {
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  checkedAt: Date;
  hasHealthCard: boolean;
  message: string;
  messageAr: string;
  healthCard?: {
    conditionType: string;
    allowBathroomAnyTime: boolean;
    extraTimeMinutes: number;
    expiresAt: string;
  };
}

export function HealthCheckClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checks, setChecks] = useState<HealthCheck[]>([]);

  const handleScan = async (result: ScanResult) => {
    setIsProcessing(true);

    try {
      const response = await fetch('/api/scanner/health-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: result.qrPayload,
        }),
      });

      const data = await response.json();

      if (data.ok && data.student) {
        const check: HealthCheck = {
          studentId: data.student.id,
          studentName: data.student.name,
          studentNameAr: data.student.nameAr,
          className: data.student.className,
          photoUrl: data.student.photoUrl,
          checkedAt: new Date(),
          hasHealthCard: !!data.healthCard,
          message: data.message,
          messageAr: data.messageAr,
          healthCard: data.healthCard
            ? {
                conditionType: data.healthCard.conditionType,
                allowBathroomAnyTime: data.healthCard.privileges?.allowBathroomAnyTime || false,
                extraTimeMinutes: data.healthCard.timing?.extraTimeMinutes || 0,
                expiresAt: data.healthCard.expiresAt || '',
              }
            : undefined,
        };

        setChecks((prev) => [check, ...prev]);
      } else {
        const errorCheck: HealthCheck = {
          studentId: 0,
          studentName: 'Error',
          studentNameAr: 'Error',
          className: '',
          checkedAt: new Date(),
          hasHealthCard: false,
          message: data.message || 'Failed to check health card',
          messageAr: data.messageAr || 'Failed to check health card',
        };

        setChecks((prev) => [errorCheck, ...prev]);
      }
    } catch (error) {
      console.error('Health check error:', error);

      const errorCheck: HealthCheck = {
        studentId: 0,
        studentName: 'Error',
        studentNameAr: 'Error',
        className: '',
        checkedAt: new Date(),
        hasHealthCard: false,
        message: 'Failed to process scan',
        messageAr: 'Failed to process scan',
      };

      setChecks((prev) => [errorCheck, ...prev]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const withCardCount = checks.filter((c) => c.hasHealthCard).length;
  const withoutCardCount = checks.filter((c) => !c.hasHealthCard).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Health Card Scanner</h1>
              <p className="text-lg text-gray-600 font-arabic">ماسح البطاقة الصحية</p>
            </div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>

          {/* Info Banner */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium">Operational Scanner</p>
                <p className="text-blue-700">This scanner is for checking health privileges only. No data is recorded.</p>
                <p className="text-blue-700 font-arabic">هذا الماسح للتحقق من الامتيازات الصحية فقط. لا يتم تسجيل أي بيانات.</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{withCardCount}</div>
              <div className="text-xs text-green-700">With Health Card</div>
              <div className="text-xs text-green-700 font-arabic">لديه بطاقة صحية</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-gray-600">{withoutCardCount}</div>
              <div className="text-xs text-gray-700">No Health Card</div>
              <div className="text-xs text-gray-700 font-arabic">لا توجد بطاقة صحية</div>
            </div>
          </div>
        </div>
      </div>

      {/* Checks List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {checks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No checks yet</p>
              <p className="font-arabic">لا توجد فحوصات بعد</p>
            </div>
          ) : (
            checks.map((check, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  check.hasHealthCard
                    ? 'border-green-200 bg-green-50/50'
                    : 'border-gray-200 bg-gray-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Status Icon */}
                  <div className="flex-shrink-0">
                    {check.hasHealthCard ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    ) : (
                      <XCircle className="w-8 h-8 text-gray-400" />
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

                    {/* Health Card Badge */}
                    <div className="mt-2">
                      {check.hasHealthCard ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                          <Heart className="w-3 h-3" />
                          Has Health Card
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          <XCircle className="w-3 h-3" />
                          No Health Card
                        </span>
                      )}
                    </div>

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{check.message}</p>
                      <p className="text-gray-600 font-arabic">{check.messageAr}</p>
                    </div>

                    {/* Health Card Details */}
                    {check.healthCard && (
                      <div className="mt-3 p-3 bg-purple-50 rounded-lg space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Heart className="w-4 h-4 text-purple-600" />
                          <span className="font-medium text-purple-900">
                            {check.healthCard.conditionType}
                          </span>
                        </div>
                        
                        {check.healthCard.allowBathroomAnyTime && (
                          <div className="flex items-center gap-2 text-sm text-purple-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Allowed bathroom access anytime</span>
                          </div>
                        )}
                        
                        {check.healthCard.extraTimeMinutes > 0 && (
                          <div className="flex items-center gap-2 text-sm text-purple-700">
                            <Clock className="w-4 h-4" />
                            <span>Extra time: {check.healthCard.extraTimeMinutes} minutes</span>
                          </div>
                        )}
                        
                        <div className="text-xs text-purple-600">
                          Expires: {new Date(check.healthCard.expiresAt).toLocaleDateString()}
                        </div>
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
          title="Check Health Card"
          titleAr="تحقق من البطاقة الصحية"
          subtitle="Scan to view health privileges"
          subtitleAr="امسح لعرض الامتيازات الصحية"
          showCloseButton={true}
        />
      )}

      {/* Reopen Scanner Button */}
      {!isScanning && (
        <button
          onClick={() => setIsScanning(true)}
          className="fixed bottom-6 right-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg transition-colors flex items-center gap-2"
        >
          <Heart className="w-5 h-5" />
          <span>Check Student</span>
        </button>
      )}
    </div>
  );
}
