'use client';

/**
 * Behavior Scanner
 * Record positive and negative behavior incidents
 */

import { useState } from 'react';
import { UniversalScanner, ScanResult } from '@/components/scanner/universal-scanner';
import { ThumbsUp, ThumbsDown, AlertCircle, Star, Award } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface BehaviorRecord {
  studentId: number;
  studentName: string;
  studentNameAr: string;
  className: string;
  photoUrl?: string;
  recordedAt: Date;
  behaviorType: 'positive' | 'negative';
  severityLevel: 'minor' | 'moderate' | 'major';
  description: string;
  message: string;
  messageAr: string;
}

export function BehaviorScannerClient() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [records, setRecords] = useState<BehaviorRecord[]>([]);
  const [behaviorType, setBehaviorType] = useState<'positive' | 'negative'>('positive');
  const [severityLevel, setSeverityLevel] = useState<'minor' | 'moderate' | 'major'>('moderate');
  const [description, setDescription] = useState('');

  // Update severity level when behavior type changes
  const handleBehaviorTypeChange = (type: 'positive' | 'negative') => {
    setBehaviorType(type);
    // Set default severity based on behavior type
    if (type === 'positive') {
      setSeverityLevel('moderate'); // Default to Level 2 for positive
    } else {
      setSeverityLevel('minor'); // Default to minor for negative
    }
  };

  const handleScan = async (result: ScanResult) => {
    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await fetch('/api/scanner/behavior', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPayload: result.qrPayload,
          behaviorType,
          severityLevel,
          description,
        }),
      });

      const data = await response.json();

      if (data.ok && data.student) {
        const record: BehaviorRecord = {
          studentId: data.student.id,
          studentName: data.student.name,
          studentNameAr: data.student.nameAr,
          className: data.student.className,
          photoUrl: data.student.photoUrl,
          recordedAt: new Date(),
          behaviorType,
          severityLevel,
          description,
          message: data.message,
          messageAr: data.messageAr,
        };

        setRecords((prev) => [record, ...prev]);
        setDescription('');
      }
    } catch (error) {
      console.error('Behavior recording error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const positiveCount = records.filter((r) => r.behaviorType === 'positive').length;
  const negativeCount = records.filter((r) => r.behaviorType === 'negative').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Behavior Scanner</h1>
              <p className="text-lg text-gray-600 font-arabic">ماسح السلوك</p>
            </div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>

          {/* Behavior Type Selector */}
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => handleBehaviorTypeChange('positive')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                behaviorType === 'positive'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <ThumbsUp className="w-4 h-4" />
                <span className="text-sm font-medium">Positive</span>
              </div>
              <div className="text-xs font-arabic">إيجابي</div>
            </button>
            <button
              onClick={() => handleBehaviorTypeChange('negative')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                behaviorType === 'negative'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <ThumbsDown className="w-4 h-4" />
                <span className="text-sm font-medium">Negative</span>
              </div>
              <div className="text-xs font-arabic">سلبي</div>
            </button>
          </div>

          {/* Severity Level Selector */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {behaviorType === 'positive' 
                ? 'Impact Level / مستوى التأثير' 
                : 'Severity Level / مستوى الخطورة'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {behaviorType === 'positive' ? (
                <>
                  <button
                    onClick={() => setSeverityLevel('moderate')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      severityLevel === 'moderate'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-sm font-medium">Good</div>
                    <div className="text-xs font-arabic">جيد (مستوى 2)</div>
                  </button>
                  <button
                    onClick={() => setSeverityLevel('major')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      severityLevel === 'major'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-sm font-medium">Excellent</div>
                    <div className="text-xs font-arabic">ممتاز (مستوى 3)</div>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setSeverityLevel('minor')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      severityLevel === 'minor'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-sm font-medium">Minor</div>
                    <div className="text-xs font-arabic">بسيط</div>
                  </button>
                  <button
                    onClick={() => setSeverityLevel('moderate')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      severityLevel === 'moderate'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-sm font-medium">Moderate</div>
                    <div className="text-xs font-arabic">متوسط</div>
                  </button>
                  <button
                    onClick={() => setSeverityLevel('major')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      severityLevel === 'major'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-sm font-medium">Major</div>
                    <div className="text-xs font-arabic">كبير</div>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Description Input */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description / الوصف
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter behavior description..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{positiveCount}</div>
              <div className="text-xs text-green-700">Positive</div>
              <div className="text-xs text-green-700 font-arabic">إيجابي</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-600">{negativeCount}</div>
              <div className="text-xs text-red-700">Negative</div>
              <div className="text-xs text-red-700 font-arabic">سلبي</div>
            </div>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Star className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No behavior records yet</p>
              <p className="font-arabic">لا توجد سجلات سلوك بعد</p>
            </div>
          ) : (
            records.map((record, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border-2 p-4 transition-all ${
                  record.behaviorType === 'positive'
                    ? 'border-green-200 bg-green-50/50'
                    : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {record.behaviorType === 'positive' ? (
                      <Award className="w-8 h-8 text-green-600" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-red-600" />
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

                    {/* Behavior Type Badge */}
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                          record.behaviorType === 'positive'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {record.behaviorType === 'positive' ? (
                          <ThumbsUp className="w-3 h-3" />
                        ) : (
                          <ThumbsDown className="w-3 h-3" />
                        )}
                        {record.behaviorType === 'positive' ? 'Positive' : 'Negative'}
                      </span>
                      {record.behaviorType === 'negative' && (
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            record.severityLevel === 'minor'
                              ? 'bg-yellow-100 text-yellow-700'
                              : record.severityLevel === 'moderate'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {record.severityLevel}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{record.description}</p>
                    </div>

                    {/* Message */}
                    <div className="mt-2 text-sm">
                      <p className="text-gray-700">{record.message}</p>
                      <p className="text-gray-600 font-arabic">{record.messageAr}</p>
                    </div>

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
          title="Scan Student Card"
          titleAr="امسح بطاقة الطالب"
          subtitle={`Recording ${behaviorType} behavior`}
          subtitleAr={`تسجيل سلوك ${behaviorType === 'positive' ? 'إيجابي' : 'سلبي'}`}
          showCloseButton={true}
        />
      )}

      {/* Scan Button */}
      {!isScanning && (
        <button
          onClick={() => {
            if (!description.trim()) {
              alert('Please enter a description first');
              return;
            }
            setIsScanning(true);
          }}
          className={`fixed bottom-6 right-6 px-6 py-3 text-white rounded-full shadow-lg transition-colors flex items-center gap-2 ${
            behaviorType === 'positive'
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {behaviorType === 'positive' ? (
            <ThumbsUp className="w-5 h-5" />
          ) : (
            <ThumbsDown className="w-5 h-5" />
          )}
          <span>Scan Student</span>
        </button>
      )}
    </div>
  );
}
