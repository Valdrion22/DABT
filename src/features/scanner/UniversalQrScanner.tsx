'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { Loader2, RefreshCcw, CheckCircle2, XCircle, AlertTriangle, Scan, Camera } from 'lucide-react';
import { ScanResponse } from '@/features/qr/scan-result-types';
import { ScanContext } from '@/features/qr/qr-types';
import { scanDabtQr } from '@/features/qr/scan-engine.server';

interface UniversalQrScannerProps {
  scanContext: ScanContext;
  sessionId?: string;
  classId?: string;
  sectionId?: string;
  title?: string;
  description?: string;
  onResult?: (res: ScanResponse) => void;
}

export function UniversalQrScanner({
  scanContext,
  sessionId,
  classId,
  sectionId,
  title,
  description,
  onResult
}: UniversalQrScannerProps) {
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const processingLockRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setCameraReady(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleScan = useCallback(async (detectedCodes: any[]) => {
    if (processingLockRef.current || result) return;
    const rawPayload = detectedCodes[0]?.rawValue;
    if (!rawPayload) return;

    processingLockRef.current = true;
    setProcessing(true);
    
    try {
      const res = await scanDabtQr({
        rawPayload,
        scanContext,
        sessionId,
        classId,
        sectionId
      });
      setResult(res);
      if (onResult) {
        onResult(res);
      }
    } catch (err) {
      console.error(err);
      setResult({
        ok: false,
        result: 'error',
        message: 'Network or server error occurred.'
      });
    } finally {
      setProcessing(false);
    }
  }, [result, scanContext, sessionId, classId, sectionId, onResult]);

  const resetScanner = () => {
    setResult(null);
    processingLockRef.current = false;
  };

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Premium Glass Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/90 via-white/80 to-white/70 dark:from-gray-900/90 dark:via-gray-900/80 dark:to-gray-900/70 backdrop-blur-2xl border-2 border-white/20 dark:border-white/10 shadow-2xl shadow-primary-500/10">
        
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-purple-500/5 to-blue-500/5 pointer-events-none" />
        
        {/* Header */}
        <div className="relative p-6 border-b border-white/10 dark:border-white/5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Scan className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title || 'QR Scanner'}
            </h2>
          </div>
          {description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Scanner Viewport */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
          
          {/* Scanner Frame Overlay */}
          {!result && !processing && (
            <div className="absolute inset-0 z-10 pointer-events-none">
              {/* Corner Markers */}
              <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-primary-400 rounded-tl-2xl animate-pulse" />
              <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-primary-400 rounded-tr-2xl animate-pulse" />
              <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-primary-400 rounded-bl-2xl animate-pulse" />
              <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-primary-400 rounded-br-2xl animate-pulse" />
              
              {/* Center Guide */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-dashed border-primary-400/50 rounded-2xl" />
              </div>
              
              {/* Scan Line Animation */}
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-primary-400 to-transparent animate-scan-line" />
            </div>
          )}

          {/* Camera Feed */}
          {!result && !processing && (
            <div className="relative w-full h-full">
              {!cameraReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-20">
                  <Camera className="w-16 h-16 text-gray-600 mb-4 animate-pulse" />
                  <p className="text-gray-400 text-sm font-medium">Initializing camera...</p>
                </div>
              )}
              <Scanner
                onScan={handleScan}
                formats={['qr_code']}
                constraints={{
                  facingMode: 'environment',
                  aspectRatio: 4/3
                }}
                styles={{
                  container: { width: '100%', height: '100%' },
                  video: { objectFit: 'cover' }
                }}
              />
            </div>
          )}

          {/* Processing State */}
          {processing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary-900/95 via-purple-900/95 to-blue-900/95 backdrop-blur-xl z-20 animate-in fade-in duration-200">
              <div className="relative">
                <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-2xl animate-pulse" />
                <Loader2 className="relative w-16 h-16 text-primary-400 animate-spin" />
              </div>
              <p className="mt-6 text-white font-semibold text-lg">Processing scan...</p>
              <div className="mt-3 flex gap-1">
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          {/* Result State */}
          {result && (
            <div className="absolute inset-0 flex flex-col bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 z-20 p-6 animate-in fade-in zoom-in duration-300">
              
              {/* Result Icon */}
              <div className="flex-shrink-0 flex justify-center mb-6">
                {result.ok ? (
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse" />
                    <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-green-500/50">
                      <CheckCircle2 className="w-12 h-12 text-white" />
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute inset-0 bg-red-500/20 rounded-full blur-2xl animate-pulse" />
                    <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-rose-600 flex items-center justify-center shadow-2xl shadow-red-500/50">
                      {result.result === 'permission_overdue' ? (
                        <AlertTriangle className="w-12 h-12 text-white" />
                      ) : (
                        <XCircle className="w-12 h-12 text-white" />
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Result Message */}
              <div className="flex-1 overflow-y-auto space-y-4">
                <h3 className="text-2xl font-bold text-center text-gray-900 dark:text-white leading-tight">
                  {result.message}
                </h3>
                
                {/* Student Info */}
                {result.student && (
                  <div className="rounded-2xl bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 border-2 border-primary-200 dark:border-primary-800 p-4 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 text-white font-bold text-xl flex items-center justify-center shadow-lg">
                        {result.student.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 dark:text-white truncate">{result.student.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {result.student.className} {result.student.sectionName}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Movement Info */}
                {result.movement && (
                  <div className={`rounded-2xl border-2 p-4 shadow-lg ${
                    result.movement.status === 'overdue' 
                      ? 'bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-red-300 dark:border-red-800'
                      : 'bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-300 dark:border-blue-800'
                  }`}>
                    <p className="font-bold text-gray-900 dark:text-white mb-2">
                      {result.movement.destinationName ? `Destination: ${result.movement.destinationName}` : 'Movement Status'}
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {result.movement.actionHint}
                    </p>
                  </div>
                )}

                {/* Health Card Info */}
                {result.healthCard && (
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-2 border-emerald-300 dark:border-emerald-800 p-4 shadow-lg">
                    <p className="font-bold text-gray-900 dark:text-white mb-3 pb-2 border-b border-emerald-200 dark:border-emerald-800">
                      Health Privileges
                    </p>
                    <ul className="space-y-2">
                      {result.healthCard.privileges?.bathroomAnytime && (
                        <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span>Bathroom access anytime</span>
                        </li>
                      )}
                      {result.healthCard.privileges?.allowMultipleExitsWithoutMisuseReport && (
                        <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span>Multiple exits allowed</span>
                        </li>
                      )}
                      {result.healthCard.privileges?.earlyBuildingEntry && (
                        <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span>Early building entry</span>
                        </li>
                      )}
                      {result.healthCard.privileges?.teacherOperationalNote && (
                        <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span>{result.healthCard.privileges.teacherOperationalNote}</span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {/* Scan Next Button */}
              <button
                onClick={resetScanner}
                className="mt-6 w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-bold text-lg shadow-2xl shadow-primary-500/30 hover:shadow-primary-500/50 transition-all active:scale-95"
              >
                <RefreshCcw className="w-5 h-5" />
                Scan Next Student
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
