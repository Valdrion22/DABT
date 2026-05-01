/**
 * QR Code Decoder Core
 * High-performance decoding with GPU acceleration + parallel processing
 */

import { BrowserQRCodeReader } from '@zxing/library';

let reader: BrowserQRCodeReader | null = null;
let frameCount = 0;
let adaptiveScale = 0.5;
let lastDecodeTime = 0;
let gpuCanvas: OffscreenCanvas | null = null;
let gpuCtx: OffscreenCanvasRenderingContext2D | null = null;
let cpuCanvas: HTMLCanvasElement | null = null;
let cpuCtx: CanvasRenderingContext2D | null = null;

// Prediction model for ROI
interface ROI {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ExtractOptions {
  frameSkip?: number;
  scaleMultiplier?: number;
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
  useGPU: boolean = true,
  options: ExtractOptions = {}
): ImageData | null {
  const frameSkip = Math.max(1, Math.floor(options.frameSkip ?? 3));
  const scaleMultiplier = Math.max(0.5, Math.min(1.5, options.scaleMultiplier ?? 1));

  // Frame skip optimization (configurable by mode)
  frameCount++;
  if (frameCount % frameSkip !== 0) {
    return null;
  }

  // Adaptive resolution
  updateAdaptiveScale();

  const effectiveScale = Math.max(0.25, Math.min(1.25, adaptiveScale * scaleMultiplier));
  const width = Math.floor(video.videoWidth * effectiveScale);
  const height = Math.floor(video.videoHeight * effectiveScale);

  if (width === 0 || height === 0) return null;

  // Try GPU-accelerated extraction
  if (useGPU && typeof OffscreenCanvas !== 'undefined') {
    try {
      if (!gpuCanvas) {
        gpuCanvas = new OffscreenCanvas(width, height);
      }
      if (!gpuCtx) {
        gpuCtx = gpuCanvas.getContext('2d', {
          alpha: false,
          desynchronized: true,
          willReadFrequently: false, // GPU mode
        });
      }
      if (gpuCanvas.width !== width || gpuCanvas.height !== height) {
        gpuCanvas.width = width;
        gpuCanvas.height = height;
      }

      if (gpuCtx) {
        gpuCtx.drawImage(video, 0, 0, width, height);
        return gpuCtx.getImageData(0, 0, width, height);
      }
    } catch {
      // Fallback to CPU
    }
  }

  // CPU fallback
  if (!cpuCanvas) {
    cpuCanvas = document.createElement('canvas');
  }
  if (!cpuCtx) {
    cpuCtx = cpuCanvas.getContext('2d', {
      alpha: false,
      desynchronized: true,
      willReadFrequently: true,
    });
  }
  if (!cpuCtx) return null;
  if (cpuCanvas.width !== width || cpuCanvas.height !== height) {
    cpuCanvas.width = width;
    cpuCanvas.height = height;
  }

  cpuCtx.drawImage(video, 0, 0, width, height);
  return cpuCtx.getImageData(0, 0, width, height);
}

/**
 * Extract ROI (Region of Interest) based on prediction
 */
export function extractROI(
  video: HTMLVideoElement,
  useGPU: boolean = true,
  options: ExtractOptions = {}
): ImageData | null {
  const roi = predictROI();
  
  if (!roi) {
    return extractFrame(video, useGPU, options);
  }

  const scaleMultiplier = Math.max(0.5, Math.min(1.5, options.scaleMultiplier ?? 1));

  // Extract only ROI region
  const effectiveScale = Math.max(0.25, Math.min(1.25, adaptiveScale * scaleMultiplier));
  const clampedX = Math.max(0, roi.x);
  const clampedY = Math.max(0, roi.y);
  const clampedW = Math.max(1, Math.min(roi.width, video.videoWidth - clampedX));
  const clampedH = Math.max(1, Math.min(roi.height, video.videoHeight - clampedY));
  const width = Math.floor(clampedW * effectiveScale);
  const height = Math.floor(clampedH * effectiveScale);

  if (width === 0 || height === 0) return null;

  if (useGPU && typeof OffscreenCanvas !== 'undefined') {
    try {
      if (!gpuCanvas) {
        gpuCanvas = new OffscreenCanvas(width, height);
      }
      if (!gpuCtx) {
        gpuCtx = gpuCanvas.getContext('2d', {
          alpha: false,
          desynchronized: true,
          willReadFrequently: false,
        });
      }
      if (gpuCanvas.width !== width || gpuCanvas.height !== height) {
        gpuCanvas.width = width;
        gpuCanvas.height = height;
      }

      if (gpuCtx) {
        gpuCtx.drawImage(
          video,
          clampedX, clampedY, clampedW, clampedH,
          0, 0, width, height
        );
        return gpuCtx.getImageData(0, 0, width, height);
      }
    } catch {
      // Fallback
    }
  }

  if (!cpuCanvas) {
    cpuCanvas = document.createElement('canvas');
  }
  if (!cpuCtx) {
    cpuCtx = cpuCanvas.getContext('2d', {
      alpha: false,
      desynchronized: true,
      willReadFrequently: true,
    });
  }
  if (!cpuCtx) return null;
  if (cpuCanvas.width !== width || cpuCanvas.height !== height) {
    cpuCanvas.width = width;
    cpuCanvas.height = height;
  }

  cpuCtx.drawImage(
    video,
    clampedX, clampedY, clampedW, clampedH,
    0, 0, width, height
  );
  return cpuCtx.getImageData(0, 0, width, height);
}

/**
 * Adaptive resolution based on performance
 */
function updateAdaptiveScale(): void {
  if (lastDecodeTime > 24) {
    // Too slow, reduce quality
    adaptiveScale = Math.max(0.25, adaptiveScale - 0.05);
  } else if (lastDecodeTime < 10) {
    // Fast enough, increase quality
    adaptiveScale = Math.min(1.0, adaptiveScale + 0.05);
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
  gpuCanvas = null;
  gpuCtx = null;
  cpuCanvas = null;
  cpuCtx = null;
}
