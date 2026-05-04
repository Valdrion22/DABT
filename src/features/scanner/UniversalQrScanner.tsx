'use client';

import { useState, useCallback } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { Loader2, RefreshCcw, CheckCircle2, XCircle } from 'lucide-react';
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

  const handleScan = useCallback(async (detectedCodes: any[]) => {
    if (processing || result) return;
    const rawPayload = detectedCodes[0]?.rawValue;
    if (!rawPayload) return;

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
        message: 'A network or server error occurred.'
      });
    } finally {
      setProcessing(false);
    }
  }, [processing, result, scanContext, sessionId, classId, sectionId, onResult]);

  const resetScanner = () => {
    setResult(null);
  };

  return (
    <div className="relative w-full max-w-md mx-auto overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-white/10 text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {title || 'QR Scanner'}
        </h2>
        {description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {description}
          </p>
        )}
      </div>

      {/* Scanner Area */}
      <div className="relative aspect-[4/3] bg-black/5 dark:bg-black/40">
        {!result && !processing && (
          <Scanner
            onScan={handleScan}
            formats={['qr_code']}
            styles={{
              container: { width: '100%', height: '100%' },
              video: { objectFit: 'cover' }
            }}
          />
        )}

        {processing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm z-10">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-white font-medium">Processing...</p>
          </div>
        )}

        {result && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-900 z-10 p-6 text-center animate-in fade-in zoom-in duration-200">
            {result.ok ? (
              <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            ) : (
              <XCircle className="w-16 h-16 text-red-500 mb-4" />
            )}
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {result.message}
            </h3>
            
            {result.student && (
              <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 w-full mb-4">
                <p className="font-semibold">{result.student.name}</p>
                <p>{result.student.className} {result.student.sectionName}</p>
              </div>
            )}

            {result.movement && (
              <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 w-full mb-4">
                <p className="font-semibold">Destination: {result.movement.destinationName || 'N/A'}</p>
                <p>{result.movement.actionHint}</p>
              </div>
            )}

            {result.healthCard && (
              <div className="text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 w-full mb-4 text-left">
                <p className="font-semibold border-b border-emerald-200 dark:border-emerald-800 pb-1 mb-2">Health Privileges</p>
                <ul className="space-y-1 list-disc pl-4">
                  {result.healthCard.privileges?.bathroomAnytime && <li>Bathroom anytime</li>}
                  {result.healthCard.privileges?.allowMultipleExitsWithoutMisuseReport && <li>Multiple exits allowed</li>}
                  {result.healthCard.privileges?.earlyBuildingEntry && <li>Early entry</li>}
                  {result.healthCard.privileges?.teacherOperationalNote && <li>Note: {result.healthCard.privileges.teacherOperationalNote}</li>}
                </ul>
              </div>
            )}

            <button
              onClick={resetScanner}
              className="mt-auto flex items-center justify-center w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
            >
              <RefreshCcw className="w-5 h-5 mr-2" />
              Scan Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
