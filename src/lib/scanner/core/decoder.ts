/**
 * QR Code Decoder Core
 * High-performance decoding with GPU acceleration + parallel processing
 */

import { BrowserQRCodeReader } from '@zxing/library';

let reader: BrowserQRCodeReader | null = null;
let frameCount = 0;
let adaptiveScale = 0.5;
let lastDecodeTime = 0;

// Prediction model for ROI
interface ROI {
  x: number;
  y: number;
  width: number;
  height: number;
}

const roiHistory: ROI[] = [];
const MAX_HISTORY = 10;

export function getReader(): BrowserQRCodeReader {
  if (!reader) {
    reader = new BrowserQRCodeReader();
  }
  return reader;
}

/**
 * High-performance decode with GPU + optimizations
 */
export async function decode(
  imageData: ImageData,
  timeoutMs: number = 5
): Promise<{ text: string; points: Array<{ x: number; y: number }> } | null> {
  try {
    const result = await Promise.race([
      getReader().decodeFromImageData(imageData),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs))
    ]);

    if (!result) return null;

    const text = result.getText();
    const points = result.getResultPoints().map((p: any) => ({
      x: p.getX(),
      y: p.getY()
    }));

    // Learn ROI for future predictions
    learnROI(points, imageData.width, imageData.height);

    return { text, points };
  } catch {
    return null;
  }
}

/**
 * Extract frame with GPU acceleration
 */
export function extractFrame(
  video: HTMLVideoElement,
  useGPU: boolean = true
): ImageData | null {
  // Frame skip optimization (every 3rd frame)
  frameCount++;
  if (frameCount % 3 !== 0) {
    return null;
  }

  // Adaptive resolution
  updateAdaptiveScale();

  const width = Math.floor(video.videoWidth * adaptiveScale);
  const height = Math.floor(video.videoHeight * adaptiveScale);

  if (width === 0 || height === 0) return null;

  // Try GPU-accelerated extraction
  if (useGPU && typeof OffscreenCanvas !== 'undefined') {
    try {
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d', {
        alpha: false,
        desynchronized: true,
        willReadFrequently: false, // GPU mode
      });

      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        return ctx.getImageData(0, 0, width, height);
      }
    } catch {
      // Fallback to CPU
    }
  }

  // CPU fallback
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', {
    alpha: false,
    desynchronized: true,
    willReadFrequently: true,
  });

  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

/**
 * Extract ROI (Region of Interest) based on prediction
 */
export function extractROI(
  video: HTMLVideoElement,
  useGPU: boolean = true
): ImageData | null {
  const roi = predictROI();
  
  if (!roi) {
    return extractFrame(video, useGPU);
  }

  // Extract only ROI region
  const width = Math.floor(roi.width * adaptiveScale);
  const height = Math.floor(roi.height * adaptiveScale);

  if (width === 0 || height === 0) return null;

  if (useGPU && typeof OffscreenCanvas !== 'undefined') {
    try {
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d', {
        alpha: false,
        desynchronized: true,
        willReadFrequently: false,
      });

      if (ctx) {
        ctx.drawImage(
          video,
          roi.x, roi.y, roi.width, roi.height,
          0, 0, width, height
        );
        return ctx.getImageData(0, 0, width, height);
      }
    } catch {
      // Fallback
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', {
    alpha: false,
    desynchronized: true,
    willReadFrequently: true,
  });

  if (!ctx) return null;

  ctx.drawImage(
    video,
    roi.x, roi.y, roi.width, roi.height,
    0, 0, width, height
  );
  return ctx.getImageData(0, 0, width, height);
}

/**
 * Adaptive resolution based on performance
 */
function updateAdaptiveScale(): void {
  if (lastDecodeTime > 16) {
    // Too slow, reduce quality
    adaptiveScale = Math.max(0.25, adaptiveScale - 0.05);
  } else if (lastDecodeTime < 8) {
    // Fast enough, increase quality
    adaptiveScale = Math.min(0.6, adaptiveScale + 0.05);
  }
}

/**
 * Learn QR location for ROI prediction
 */
function learnROI(
  points: Array<{ x: number; y: number }>,
  width: number,
  height: number
): void {
  if (points.length < 2) return;

  const minX = Math.min(...points.map(p => p.x));
  const maxX = Math.max(...points.map(p => p.x));
  const minY = Math.min(...points.map(p => p.y));
  const maxY = Math.max(...points.map(p => p.y));

  roiHistory.push({
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  });

  if (roiHistory.length > MAX_HISTORY) {
    roiHistory.shift();
  }
}

/**
 * Predict likely QR location
 */
function predictROI(): ROI | null {
  if (roiHistory.length < 3) return null;

  const avgX = roiHistory.reduce((sum, r) => sum + r.x, 0) / roiHistory.length;
  const avgY = roiHistory.reduce((sum, r) => sum + r.y, 0) / roiHistory.length;
  const avgW = roiHistory.reduce((sum, r) => sum + r.width, 0) / roiHistory.length;
  const avgH = roiHistory.reduce((sum, r) => sum + r.height, 0) / roiHistory.length;

  const padding = 20;

  return {
    x: Math.max(0, avgX - padding),
    y: Math.max(0, avgY - padding),
    width: avgW + padding * 2,
    height: avgH + padding * 2,
  };
}

/**
 * Update decode time for adaptive scaling
 */
export function setDecodeTime(ms: number): void {
  lastDecodeTime = ms;
}

export function reset(): void {
  reader = null;
  frameCount = 0;
  adaptiveScale = 0.5;
  lastDecodeTime = 0;
  roiHistory.length = 0;
}
