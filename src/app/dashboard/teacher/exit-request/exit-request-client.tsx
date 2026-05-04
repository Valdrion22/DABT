'use client';

/**
 * Exit Request Scanner
 * Create and manage student exit requests with special timer logic
 * 
 * SPECIAL TIMER LOGIC:
 * 1. Scan student → Create exit request with "pending" status (timer NOT started)
 * 2. Show button: "الطالب خرج من عندي" (Student left from me)
 * 3. When clicked → Set status to "outside", start 5-minute timer
 */

import { useState, useEffect } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { Clock, MapPin, CheckCircle2, AlertCircle, Timer, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ExitRequest {
  id: string;
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  status: 'pending' | 'outside' | 'returned';
  destinationName: string;
  destinationNameAr: string;
  expectedReturnAt?: string;
  expectedDurationMinutes?: number;
  createdAt: Date;
  message: string;
  messageAr: string;
}

export function ExitRequestClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [requests, setRequests] = useState<ExitRequest[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<string>('');
  const [destinations, setDestinations] = useState<Array<{ id: string; name_en: string; name_ar: string }>>([]);
  const [mode, setMode] = useState<'create' | 'return'>('create');

  // Load destinations
  useEffect(() => {
    loadDestinations();
  }, []);

  const loadDestinations = async () => {
    try {
      const response = await fetch('/api/scanner/exit-destinations');
      if (response.ok) {
        const data = await response.json();
        setDestinations(data.destinations || []);
        if (data.destinations?.length > 0) {
          setSelectedDestination(data.destinations[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load destinations:', error);
    }
  };

  const handleScan = async (result: ScanResult) => {
    setIsProcessing(true);

    try {
      if (mode === 'create') {
        // Create exit request
        const response = await fetch('/api/scanner/exit-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            rawPayload: result.qrPayload,
            destinationId: selectedDestination,
          }),
        });

        const data = await response.json();

        if (data.ok && data.student && data.exitRequest) {
          const request: ExitRequest = {
            id: data.exitRequest.id,
            studentId: data.student.id,
            studentName: data.student.name,
            studentNameAr: data.student.nameAr,
            className: data.student.className,
            photoUrl: data.student.photoUrl,
            status: 'pending',
            destinationName: data.exitRequest.destinationName,
            destinationNameAr: data.exitRequest.destinationNameAr,
            expectedDurationMinutes: data.exitRequest.expectedDurationMinutes,
            createdAt: new Date(),
            message: data.message,
            messageAr: data.messageAr,
          };

          setRequests((prev) => [request, ...prev]);
        }
      } else {
        // Record return
        const response = await fetch('/api/scanner/exit-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'return',
            rawPayload: result.qrPayload,
          }),
        });

        const data = await response.json();

        if (data.ok && data.student && data.exitRequest) {
          // Update existing request or add new one
          setRequests((prev) => {
            const existingIndex = prev.findIndex((r) => r.id === data.exitRequest.id);
            if (existingIndex >= 0) {
              const updated = [...prev];
              updated[existingIndex] = {
                ...updated[existingIndex],
                status: 'returned',
                message: data.message,
                messageAr: data.messageAr,
              };
              return updated;
            }
            return prev;
          });
        }
      }
    } catch (error) {
      console.error('Exit request error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartTimer = async (requestId: string) => {
    try {
      const response = await fetch('/api/scanner/exit-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          exitRequestId: requestId,
        }),
      });

      const data = await response.json();

      if (data.ok) {
        // Update request status
        setRequests((prev) =>
          prev.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  status: 'outside',
                  expectedReturnAt: data.exitRequest?.expectedReturnAt,
                  message: data.message,
                  messageAr: data.messageAr,
                }
              : r
          )
        );
      }
    } catch (error) {
      console.error('Failed to start timer:', error);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const outsideCount = requests.filter((r) => r.status === 'outside').length;
  const returnedCount = requests.filter((r) => r.status === 'returned').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Exit Request Scanner</h1>
              <p className="text-lg text-gray-600 font-arabic">ماسح طلبات الخروج</p>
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
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="text-sm font-medium">Create Exit</div>
              <div className="text-xs font-arabic">إنشاء خروج</div>
            </button>
            <button
              onClick={() => setMode('return')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                mode === 'return'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="text-sm font-medium">Record Return</div>
              <div className="text-xs font-arabic">تسجيل العودة</div>
            </button>
          </div>

          {/* Destination Selector (only for create mode) */}
          {mode === 'create' && destinations.length > 0 && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination / الوجهة
              </label>
              <select
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {destinations.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.name_en} / {dest.name_ar}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Stats */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
              <div className="text-xs text-yellow-700">Pending</div>
              <div className="text-xs text-yellow-700 font-arabic">قيد الانتظار</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-orange-600">{outsideCount}</div>
              <div className="text-xs text-orange-700">Outside</div>
              <div className="text-xs text-orange-700 font-arabic">خارج</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{returnedCount}</div>
              <div className="text-xs text-green-700">Returned</div>
              <div className="text-xs text-green-700 font-arabic">عاد</div>
            </div>
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <LogOut className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No exit requests yet</p>
              <p className="font-arabic">لا توجد طلبات خروج بعد</p>
            </div>
          ) : (
            requests.map((request, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  request.status === 'pending'
                    ? 'border-yellow-200 bg-yellow-50/50'
                    : request.status === 'outside'
                    ? 'border-orange-200 bg-orange-50/50'
                    : 'border-green-200 bg-green-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Status Icon */}
                  <div className="flex-shrink-0">
                    {request.status === 'pending' ? (
                      <Clock className="w-8 h-8 text-yellow-600" />
                    ) : request.status === 'outside' ? (
                      <Timer className="w-8 h-8 text-orange-600" />
                    ) : (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    )}
                  </div>

                  {/* Student Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      {request.photoUrl && (
                        <img
                          src={request.photoUrl}
                          alt={request.studentName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{request.studentName}</h3>
                        <p className="text-sm text-gray-600 font-arabic">{request.studentNameAr}</p>
                        {request.className && (
                          <p className="text-xs text-gray-500">{request.className}</p>
                        )}
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="mt-2 flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{request.destinationName}</span>
                      <span className="text-gray-600 font-arabic">{request.destinationNameAr}</span>
                    </div>

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{request.message}</p>
                      <p className="text-gray-600 font-arabic">{request.messageAr}</p>
                    </div>

                    {/* Timer Info */}
                    {request.status === 'outside' && request.expectedReturnAt && (
                      <div className="mt-2 p-2 bg-orange-100 rounded-lg text-sm">
                        <div className="flex items-center gap-2">
                          <Timer className="w-4 h-4 text-orange-600" />
                          <span className="text-orange-900">
                            Expected return: {new Date(request.expectedReturnAt).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Start Timer Button (only for pending status) */}
                    {request.status === 'pending' && (
                      <button
                        onClick={() => handleStartTimer(request.id)}
                        className="mt-3 w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors font-medium"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Timer className="w-4 h-4" />
                          <span>الطالب خرج من عندي</span>
                        </div>
                        <div className="text-xs opacity-90">Student left from me</div>
                      </button>
                    )}

                    {/* Timestamp */}
                    <p className="mt-2 text-xs text-gray-500">
                      {request.createdAt.toLocaleTimeString()}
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
          title={mode === 'create' ? 'Scan to Create Exit' : 'Scan to Record Return'}
          titleAr={mode === 'create' ? 'امسح لإنشاء خروج' : 'امسح لتسجيل العودة'}
          showCloseButton={true}
        />
      )}

      {/* Scan Button */}
      {!isScanning && (
        <button
          onClick={() => setIsScanning(true)}
          className="fixed bottom-6 right-6 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-full shadow-lg transition-colors flex items-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          <span>{mode === 'create' ? 'Scan Student' : 'Scan Return'}</span>
        </button>
      )}
    </div>
  );
}
