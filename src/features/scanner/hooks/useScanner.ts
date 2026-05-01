/**
 * QR code scanning logic with ZXing integration
 */

import { useEffect, useRef, useState } from 'react';
import type { ScanType } from '../lib/mode-config';
import { decodeQR } from '@/lib/scanner';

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
        // Use production QR decoder
        const result = await decodeQR(videoElement);

        if (result && result.studentId) {
          const now = Date.now();
          const decodeMs = now - decodeStart;

          // Mode-aware debounce
          const debounceMs = scanType === 'multi' ? 100 : 300;
          
          if (now - lastScanTimeRef.current < debounceMs) {
            isScanningRef.current = false;
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          // Check for duplicates in multi mode
          if (scanType === 'multi' && scannedSetRef.current.has(result.studentId)) {
            // Duplicate detected - trigger callback for visual feedback
            onScan(result.studentId);
            isScanningRef.current = false;
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          lastScanTimeRef.current = now;

          if (scanType === 'multi') {
            scannedSetRef.current.add(result.studentId);
          }

          onScan(result.studentId);

          // Single mode: pause scanning briefly to show success
          if (scanType === 'single') {
            pausedForSingleScanRef.current = true;
            setTimeout(() => {
              pausedForSingleScanRef.current = false;
              scannedSetRef.current.clear(); // Clear to allow same student re-scan
            }, 1200);
          }

          setMetrics((prev) => ({
            ...prev,
            codesDetected: prev.codesDetected + 1,
            decodeMs,
          }));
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
  };

  const stopScanning = () => {
    setIsScanning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const reset = () => {
    scannedSetRef.current.clear();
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
