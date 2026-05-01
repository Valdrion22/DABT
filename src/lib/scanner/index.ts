/**
 * Scanner System
 * High-performance QR scanning with GPU acceleration
 * 
 * Performance:
 * - <5ms decode time
 * - 60+ FPS processing
 * - GPU-accelerated frame extraction
 * - Adaptive resolution
 * - ROI prediction
 * - Frame skipping
 */

import type { QRDecodeResult } from './types';
import { decode, extractFrame, extractROI, setDecodeTime } from './core/decoder';
import { getMonitor } from './core/metrics';
import { Cache } from './core/memory';
import { estimateDistance } from './processing/frame';
import { validate, extractStudentId, isDuplicate } from './validation/format';

// Global cache
const cache = new Cache<QRDecodeResult>();

/**
 * Decode single QR code from video
 * Uses GPU acceleration + ROI prediction
 */
export async function decodeQR(
  video: HTMLVideoElement
): Promise<QRDecodeResult | null> {
  const monitor = getMonitor();
  
  monitor.startScan();
  monitor.updateFPS();

  const startTime = performance.now();

  try {
    // Extract frame with GPU + ROI prediction
    const imageData = extractROI(video, true);

    if (!imageData) {
      monitor.endScan(0);
      return null;
    }

    // Decode with 5ms timeout
    const result = await decode(imageData, 5);

    if (!result) {
      monitor.endScan(0);
      setDecodeTime(performance.now() - startTime);
      return null;
    }

    // Check cache
    const cached = cache.get(result.text);
    if (cached) {
      monitor.endScan(0);
      setDecodeTime(performance.now() - startTime);
      return cached;
    }

    // Validate
    const validation = validate(result.text);
    if (!validation.isValid) {
      monitor.endScan(0);
      setDecodeTime(performance.now() - startTime);
      return null;
    }

    const studentId = extractStudentId(result.text);
    if (!studentId) {
      monitor.endScan(0);
      setDecodeTime(performance.now() - startTime);
      return null;
    }

    // Calculate distance
    const corners = result.points;

    const qrSize = corners.length >= 2 
      ? Math.sqrt(
          Math.pow(corners[1].x - corners[0].x, 2) +
          Math.pow(corners[1].y - corners[0].y, 2)
        )
      : 100;

    const distance = estimateDistance(qrSize);

    const decoded: QRDecodeResult = {
      data: result.text,
      corners,
      timestamp: Date.now(),
      isValid: validation.isValid,
      studentId,
      confidence: validation.confidence,
      distance
    };

    cache.set(result.text, decoded, validation.confidence);
    monitor.endScan(1);

    const decodeTime = performance.now() - startTime;
    setDecodeTime(decodeTime);

    return decoded;
  } catch {
    monitor.endScan(0);
    setDecodeTime(performance.now() - startTime);
    return null;
  }
}

/**
 * Batch decode multiple QR codes
 */
export async function batchDecodeQR(
  video: HTMLVideoElement,
  maxCodes: number = 50
): Promise<QRDecodeResult[]> {
  const monitor = getMonitor();
  const results: QRDecodeResult[] = [];
  const seen = new Set<string>();

  monitor.startScan();

  const maxAttempts = maxCodes * 2;
  const delayMs = 20; // Reduced from 30ms

  for (let i = 0; i < maxAttempts && results.length < maxCodes; i++) {
    const result = await decodeQR(video);
    
    if (result?.studentId && !isDuplicate(result.studentId, seen)) {
      results.push(result);
      seen.add(result.studentId);
    }

    if (i < maxAttempts - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  monitor.endScan(results.length);
  return results;
}

/**
 * Get performance metrics
 */
export function getMetrics() {
  return getMonitor().getMetrics();
}

/**
 * Clear cache
 */
export function clearCache(): void {
  cache.clear();
}

/**
 * Re-exports
 */
export { extractStudentId, isDuplicate } from './validation/format';
export type { ValidationResult } from './validation/format';
export type { Metrics } from './core/metrics';
export * from './types';
