'use client';

import { useState, useCallback } from 'react';
import { useAttendanceSession } from './use-attendance-session';
import { isCriticallyLate } from '@/lib/attendance/status-calculator';

interface ScanResult {
  success: boolean;
  status: 'present' | 'late' | 'critical_late';
  message: string;
  studentName?: string;
}

export function useScanHandler(classStartTime: Date, classEndTime: Date) {
  const { session, addScan } = useAttendanceSession();
  const [lastScan, setLastScan] = useState<ScanResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  /**
   * Handle QR scan
   */
  const handleScan = useCallback(
    async (qrData: string): Promise<ScanResult> => {
      if (!session) {
        return {
          success: false,
          status: 'present',
          message: 'No active session',
        };
      }

      if (isProcessing) {
        return {
          success: false,
          status: 'present',
          message: 'Processing previous scan',
        };
      }

      setIsProcessing(true);

      try {
        // Parse QR code (format: STUDENT:{id})
        const match = qrData.match(/^STUDENT:(\d+)$/);
        if (!match) {
          throw new Error('Invalid QR code format');
        }

        const studentId = match[1];

        // TODO: Fetch student data from cache/API
        // For now, use placeholder
        const studentName = `Student ${studentId}`;

        // Add scan
        const scannedStudent = await addScan({
          studentId,
          studentName,
          classStartTime,
        });

        // Check if critically late
        const isCritical = isCriticallyLate(
          classStartTime,
          classEndTime,
          scannedStudent.scannedAt
        );

        const result: ScanResult = {
          success: true,
          status: isCritical ? 'critical_late' : scannedStudent.computedStatus,
          message:
            scannedStudent.computedStatus === 'present'
              ? 'حاضر'
              : isCritical
              ? 'متأخر جداً'
              : 'متأخر',
          studentName,
        };

        setLastScan(result);
        return result;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : 'Unknown error';

        const result: ScanResult = {
          success: false,
          status: 'present',
          message: errorMsg,
        };

        setLastScan(result);
        return result;
      } finally {
        setIsProcessing(false);
      }
    },
    [session, addScan, classStartTime, classEndTime, isProcessing]
  );

  /**
   * Clear last scan result
   */
  const clearLastScan = useCallback(() => {
    setLastScan(null);
  }, []);

  return {
    handleScan,
    lastScan,
    clearLastScan,
    isProcessing,
  };
}
