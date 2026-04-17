/**
 * QR code scanning logic (Web Worker integration)
 */

import { useEffect, useRef, useState } from 'react';
import type { ScanType } from '../lib/mode-config';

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

  const workerRef = useRef<Worker | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const scannedSetRef = useRef<Set<string>>(new Set());
  const lastScanTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!videoElement || !isScanning) return;

    // Initialize canvas
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Initialize worker (placeholder - actual QR worker would be loaded here)
    // For now, we'll simulate the scanning behavior
    let frameCount = 0;
    let lastFpsUpdate = Date.now();

    const scanFrame = () => {
      if (!videoElement || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
        return;
      }

      // Update canvas size to match video
      if (canvas.width !== videoElement.videoWidth) {
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
      }

      // Draw current frame
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

      // Get image data for worker
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Simulate QR detection (in production, send to worker)
      // This is where you'd integrate with jsQR or similar
      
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
  }, [videoElement, isScanning]);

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

  const handleScan = (data: string) => {
    const now = Date.now();
    
    // Debounce rapid scans
    if (now - lastScanTimeRef.current < 300) {
      return;
    }

    // Check for duplicates in multi mode
    if (scanType === 'multi' && scannedSetRef.current.has(data)) {
      // Duplicate detected - no callback, just visual feedback
      return;
    }

    lastScanTimeRef.current = now;
    
    if (scanType === 'multi') {
      scannedSetRef.current.add(data);
    }

    onScan(data);
    
    setMetrics((prev) => ({
      ...prev,
      codesDetected: prev.codesDetected + 1,
    }));
  };

  const reset = () => {
    scannedSetRef.current.clear();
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
