/**
 * Scanner System
 * Production-grade QR scanning engine
 * 
 * Performance targets:
 * - <10ms decode time
 * - 40+ codes per scan
 * - 10-15m detection range
 * - 60 FPS processing
 */

import type { QRDecodeResult } from './types';
import { decode } from './core/decoder';
import { getMonitor } from './core/metrics';
import { Cache } from './core/memory';
import { processFrame, getAdaptiveScale, estimateDistance } from './processing/frame';
import { validate, extractStudentId, isDuplicate } from './validation/format';

// Global instances
const cache = new Cache<QRDecodeResult>();

/**
 * Decode single QR code from video
 */
export async function decodeQR(
  video: HTMLVideoElement
): Promise<QRDecodeResult | null> {
  const monitor = getMonitor();
  
  monitor.startScan();
  monitor.updateFPS();

  try {
    const metrics = monitor.getMetrics();
    const scale = getAdaptiveScale(metrics.fps);
    
    const imageData = processFrame(video, {
      scale,
      roiScale: 0.8,
      enhanceContrast: true,
      sharpen: false
    });

    if (!imageData) {
      monitor.endScan(0);
      return null;
    }

    const result = await decode(imageData, 8);

    if (!result) {
      monitor.endScan(0);
      return null;
    }

    // Check cache
    const cached = cache.get(result.text);
    if (cached) {
      monitor.endScan(0);
      return cached;
    }

    // Validate
    const validation = validate(result.text);
    if (!validation.isValid) {
      monitor.endScan(0);
      return null;
    }

    const studentId = extractStudentId(result.text);
    if (!studentId) {
      monitor.endScan(0);
      return null;
    }

    // Calculate distance
    const corners = result.points.map(p => ({
      x: p.x / scale,
      y: p.y / scale
    }));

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

    return decoded;
  } catch {
    monitor.endScan(0);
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
  const delayMs = 30;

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
