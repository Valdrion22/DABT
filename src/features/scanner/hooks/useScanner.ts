/**
 * QR code scanning logic with ZXing integration
 */

import { useEffect, useRef, useState } from 'react';
import type { ScanType } from '../lib/mode-config';
import { batchDecodeQR, decodeQR } from '@/lib/scanner';

export interface ScanResult {
  data: string;
  timestamp: number;
}

export interface ScanMetrics {
  fps: number;
  decodeMs: number;
  codesDetected: number;
  cacheHits: number;
}

export function useScanner(
  videoElement: HTMLVideoElement | null,
  scanType: ScanType,
  onScan: (data: string) => void
) {
  const [isScanning, setIsScanning] = useState(false);
  const [metrics, setMetrics] = useState<ScanMetrics>({
    fps: 0,
    decodeMs: 0,
    codesDetected: 0,
    cacheHits: 0,
  });

  const animationFrameRef = useRef<number | null>(null);
  const scannedSetRef = useRef<Set<string>>(new Set());
  const recentScansRef = useRef<Map<string, number>>(new Map());
  const lastScanTimeRef = useRef<number>(0);
  const isScanningRef = useRef(false);
  const pausedForSingleScanRef = useRef(false); // NEW: track single-mode pause

  useEffect(() => {
    if (!videoElement || !isScanning) return;

    let frameCount = 0;
    let lastFpsUpdate = Date.now();
    isScanningRef.current = false;

    const scanFrame = async () => {
      if (!videoElement || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
        return;
      }

      // Skip if already scanning or paused for single-mode
      if (isScanningRef.current || pausedForSingleScanRef.current) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
        return;
      }

      isScanningRef.current = true;
      const decodeStart = Date.now();

      try {
        if (scanType === 'multi') {
          const results = await batchDecodeQR(videoElement, 30, {
            mode: 'multi',
            priority: 'ultra',
            pipeline: 'turbo',
            qualityTier: 'auto',
            useFrameScheduler: true,
            useWorkerPool: true,
          });
          const now = Date.now();
          const decodeMs = now - decodeStart;
          let processedCount = 0;

          for (const result of results) {
            if (!result?.studentId) continue;
            const lastSeenAt = recentScansRef.current.get(result.studentId) ?? 0;
            if (now - lastSeenAt < 900) continue;
            recentScansRef.current.set(result.studentId, now);
            scannedSetRef.current.add(result.studentId);
            onScan(result.studentId);
            processedCount += 1;
          }

          lastScanTimeRef.current = now;
          if (processedCount > 0) {
            setMetrics((prev) => ({
              ...prev,
              codesDetected: prev.codesDetected + processedCount,
              decodeMs,
            }));
          }
        } else {
          // Single mode decoder with turbo pipeline
          const result = await decodeQR(videoElement, {
            mode: 'single',
            priority: 'balanced',
            pipeline: 'turbo',
            qualityTier: 'auto',
            useFrameScheduler: true,
            useWorkerPool: true,
          });

          if (result && result.studentId) {
            const now = Date.now();
            const decodeMs = now - decodeStart;

            // Single mode debounce
            const debounceMs = 300;
            if (now - lastScanTimeRef.current < debounceMs) {
              isScanningRef.current = false;
              animationFrameRef.current = requestAnimationFrame(scanFrame);
              return;
            }

            lastScanTimeRef.current = now;
            onScan(result.studentId);

            // Single mode: pause scanning briefly to show success
            pausedForSingleScanRef.current = true;
            setTimeout(() => {
              pausedForSingleScanRef.current = false;
              scannedSetRef.current.clear(); // Clear to allow same student re-scan
              recentScansRef.current.clear();
            }, 1200);

            setMetrics((prev) => ({
              ...prev,
              codesDetected: prev.codesDetected + 1,
              decodeMs,
            }));
          }
        }
      } catch (error) {
        console.error('QR decode error:', error);
      }

      isScanningRef.current = false;

      // Update FPS
      frameCount++;
      const now = Date.now();
      if (now - lastFpsUpdate >= 500) {
        const fps = Math.round((frameCount * 1000) / (now - lastFpsUpdate));
        setMetrics((prev) => ({ ...prev, fps }));
        frameCount = 0;
        lastFpsUpdate = now;
      }

      animationFrameRef.current = requestAnimationFrame(scanFrame);
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [videoElement, isScanning, scanType, onScan]);

  const startScanning = () => {
    setIsScanning(true);
    scannedSetRef.current.clear();
    recentScansRef.current.clear();
  };

  const stopScanning = () => {
    setIsScanning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const reset = () => {
    scannedSetRef.current.clear();
    recentScansRef.current.clear();
    pausedForSingleScanRef.current = false;
    setMetrics({
      fps: 0,
      decodeMs: 0,
      codesDetected: 0,
      cacheHits: 0,
    });
  };

  return {
    isScanning,
    metrics,
    startScanning,
    stopScanning,
    reset,
  };
}
