/**
 * Scanner System - Turbo Pipeline
 * World-class QR scanning with worker-thread decode, dual-engine race, frame scheduler
 * 
 * Performance:
 * - Worker-thread decode (main thread never blocks)
 * - Dual-engine race (BarcodeDetector + ZXing parallel)
 * - Frame-priority scheduler (ROI + motion + confidence weighting)
 * - Auto quality tiers (Low-end, Balanced, Turbo)
 * - Real FPS/decode/hit-rate telemetry
 * - 60+ FPS processing
 * - GPU-accelerated frame extraction
 * - Adaptive resolution
 */

import type { QRDecodeResult } from './types';
import { decode, extractFrame, extractROI, setDecodeTime, getReader } from './core/decoder';
import { getMonitor } from './core/metrics';
import { Cache } from './core/memory';
import { estimateDistance } from './processing/frame';
import { validate, extractStudentId, isDuplicate } from './validation/format';

// Global cache
const cache = new Cache<QRDecodeResult>();
let barcodeDetector: any = null;
let detectorCanvas: HTMLCanvasElement | null = null;
let detectorCtx: CanvasRenderingContext2D | null = null;

// Worker pool
let workerPool: Worker[] = [];
let workerTaskQueue: Array<{
  id: number;
  imageData: ImageData;
  timeoutMs: number;
  resolve: (result: any) => void;
}> = [];
let workerActiveTasks = new Map<number, any>();
let nextWorkerTaskId = 0;

// Device tier detection
let deviceTier: 'low' | 'balanced' | 'turbo' | null = null;
let deviceCores = 4;
let deviceMemory = 4;

const runtimeTuner = {
  avgDecodeMs: 14,
  nativeHitRate: 0,
  sampleCount: 0,
};

// Benchmark stats
const benchmarkStats = {
  fps: 0,
  decodeMs: 0,
  hitRate: 0,
  nativeHitRate: 0,
  cacheHitRate: 0,
  totalScans: 0,
  successfulScans: 0,
  framePriority: 0,
  skippedFrames: 0,
  lastFpsUpdate: 0,
  frameCount: 0,
  workerPoolSize: 0,
  activeWorkers: 0,
  queuedTasks: 0,
};

// Frame scheduler state
let lastFrameData: ImageData | null = null;
let frameHistory: Array<{ motion: number; brightness: number; timestamp: number }> = [];

function getBarcodeDetector(): any | null {
  try {
    const Detector = (globalThis as any).BarcodeDetector;
    if (!Detector) return null;
    if (!barcodeDetector) {
      barcodeDetector = new Detector({ formats: ['qr_code'] });
    }
    return barcodeDetector;
  } catch {
    return null;
  }
}

/**
 * Initialize worker pool for parallel decode
 */
async function initWorkerPool(): Promise<void> {
  if (workerPool.length > 0) return;

  detectDeviceTier();
  const poolSize = getRecommendedWorkerCount();
  benchmarkStats.workerPoolSize = poolSize;

  for (let i = 0; i < poolSize; i++) {
    try {
      const workerCode = `
        importScripts('https://unpkg.com/@zxing/library@0.20.0/umd/index.min.js');
        let reader = null;
        self.onmessage = async (e) => {
          const { id, imageData, timeoutMs } = e.data;
          try {
            if (!reader) {
              reader = new ZXing.BrowserQRCodeReader();
            }
            const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
            const decodePromise = reader.decodeFromImageData(imageData).catch(() => null);
            const result = await Promise.race([decodePromise, timeoutPromise]);
            if (result) {
              const points = result.getResultPoints();
              self.postMessage({
                id,
                success: true,
                text: result.getText(),
                points: points.map(p => ({ x: p.getX(), y: p.getY() }))
              });
            } else {
              self.postMessage({ id, success: false });
            }
          } catch (error) {
            self.postMessage({ id, success: false, error: error.message });
          }
        };
      `;
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const worker = new Worker(URL.createObjectURL(blob));
      
      worker.onmessage = (e) => {
        const { id, success, text, points } = e.data;
        const task = workerActiveTasks.get(id);
        if (task) {
          workerActiveTasks.delete(id);
          benchmarkStats.activeWorkers = workerActiveTasks.size;
          task.resolve(success ? { text, points } : null);
          processWorkerQueue();
        }
      };
      
      workerPool.push(worker);
    } catch (error) {
      console.warn('Worker creation failed:', error);
    }
  }
}

function processWorkerQueue(): void {
  if (workerTaskQueue.length === 0 || workerActiveTasks.size >= workerPool.length) return;
  
  const task = workerTaskQueue.shift();
  if (!task) return;
  
  const workerIndex = task.id % workerPool.length;
  const worker = workerPool[workerIndex];
  
  workerActiveTasks.set(task.id, task);
  benchmarkStats.activeWorkers = workerActiveTasks.size;
  benchmarkStats.queuedTasks = workerTaskQueue.length;
  
  worker.postMessage({
    id: task.id,
    imageData: task.imageData,
    timeoutMs: task.timeoutMs,
  });
}

async function decodeWithWorker(imageData: ImageData, timeoutMs: number): Promise<any> {
  if (workerPool.length === 0) {
    await initWorkerPool();
  }
  
  return new Promise((resolve) => {
    const task = {
      id: nextWorkerTaskId++,
      imageData,
      timeoutMs,
      resolve,
    };
    
    workerTaskQueue.push(task);
    benchmarkStats.queuedTasks = workerTaskQueue.length;
    processWorkerQueue();
    
    setTimeout(() => {
      if (workerActiveTasks.has(task.id) || workerTaskQueue.includes(task)) {
        workerActiveTasks.delete(task.id);
        const queueIndex = workerTaskQueue.indexOf(task);
        if (queueIndex !== -1) workerTaskQueue.splice(queueIndex, 1);
        resolve(null);
      }
    }, timeoutMs + 50);
  });
}

/**
 * Detect device tier for auto quality
 */
function detectDeviceTier(): void {
  if (deviceTier) return;
  
  deviceCores = navigator.hardwareConcurrency ?? 4;
  deviceMemory = (navigator as any).deviceMemory ?? 4;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  
  if (deviceCores <= 2 || deviceMemory <= 2) {
    deviceTier = 'low';
  } else if (deviceCores >= 8 && deviceMemory >= 8 && !isMobile) {
    deviceTier = 'turbo';
  } else {
    deviceTier = 'balanced';
  }
}

function getRecommendedWorkerCount(): number {
  detectDeviceTier();
  switch (deviceTier) {
    case 'low': return 1;
    case 'turbo': return Math.min(4, Math.floor(deviceCores / 2));
    default: return 2;
  }
}

/**
 * Frame priority scheduler
 */
function calculateFramePriority(video: HTMLVideoElement): number {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0.5;
  
  const w = Math.min(video.videoWidth, 640);
  const h = Math.min(video.videoHeight, 480);
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(video, 0, 0, w, h);
  
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  
  // Motion detection
  let motion = 0.5;
  if (lastFrameData) {
    let diff = 0;
    for (let i = 0; i < data.length; i += 16) {
      diff += Math.abs(data[i] - lastFrameData.data[i]);
    }
    motion = Math.min(1, diff / (data.length / 16) / 20);
  }
  lastFrameData = imageData;
  
  // Brightness
  let brightness = 0;
  for (let i = 0; i < data.length; i += 16) {
    brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }
  const avgBrightness = brightness / (data.length / 16);
  const brightnessScore = avgBrightness < 60 || avgBrightness > 180 ? 0.3 : 0.9;
  
  // Weighted score
  const score = motion * 0.4 + brightnessScore * 0.6;
  
  frameHistory.push({ motion, brightness: avgBrightness, timestamp: Date.now() });
  if (frameHistory.length > 10) frameHistory.shift();
  
  return Math.max(0, Math.min(1, score));
}

function shouldSkipFrame(priority: number): boolean {
  return priority < 0.3;
}

async function detectWithBarcodeDetector(video: HTMLVideoElement): Promise<QRDecodeResult[]> {
  const detector = getBarcodeDetector();
  if (!detector || video.videoWidth === 0 || video.videoHeight === 0) return [];

  const targetWidth = Math.min(video.videoWidth, 1920);
  const targetHeight = Math.min(video.videoHeight, 1080);

  if (!detectorCanvas) {
    detectorCanvas = document.createElement('canvas');
  }
  if (!detectorCtx) {
    detectorCtx = detectorCanvas.getContext('2d', {
      alpha: false,
      desynchronized: true,
      willReadFrequently: false,
    });
  }
  if (!detectorCtx) return [];
  if (detectorCanvas.width !== targetWidth || detectorCanvas.height !== targetHeight) {
    detectorCanvas.width = targetWidth;
    detectorCanvas.height = targetHeight;
  }

  detectorCtx.drawImage(video, 0, 0, targetWidth, targetHeight);
  const detections = await detector.detect(detectorCanvas);
  if (!detections || detections.length === 0) return [];

  const results: QRDecodeResult[] = [];
  for (const det of detections) {
    const rawValue = String(det.rawValue || '');
    if (!rawValue) continue;

    // Cache hit fast path
    const cached = cache.get(rawValue);
    if (cached) {
      results.push(cached);
      continue;
    }

    const validation = validate(rawValue);
    if (!validation.isValid) continue;

    const studentId = extractStudentId(rawValue);
    if (!studentId) continue;

    const points = Array.isArray(det.cornerPoints) ? det.cornerPoints : [];
    const corners = points.map((p: any) => ({ x: Number(p.x), y: Number(p.y) }));
    const qrSize = corners.length >= 2
      ? Math.sqrt(
          Math.pow(corners[1].x - corners[0].x, 2) +
          Math.pow(corners[1].y - corners[0].y, 2),
        )
      : 100;

    const decoded: QRDecodeResult = {
      data: rawValue,
      corners,
      timestamp: Date.now(),
      isValid: true,
      studentId,
      confidence: Math.max(validation.confidence, 0.95), // Native detector usually high quality
      distance: estimateDistance(qrSize),
    };

    cache.set(rawValue, decoded, decoded.confidence ?? 0.95);
    results.push(decoded);
  }

  return results;
}

function updateRuntimeTuner(decodeMs: number, nativeHit: boolean): void {
  runtimeTuner.sampleCount = Math.min(runtimeTuner.sampleCount + 1, 400);
  runtimeTuner.avgDecodeMs = runtimeTuner.avgDecodeMs * 0.85 + decodeMs * 0.15;
  runtimeTuner.nativeHitRate = runtimeTuner.nativeHitRate * 0.9 + (nativeHit ? 0.1 : 0);
}

function pickAdaptivePriority(
  mode: 'single' | 'multi',
  requested: DecodeQROptions['priority']
): NonNullable<DecodeQROptions['priority']> {
  if (requested) return requested;

  // Auto-tune priority by real runtime conditions.
  if (mode === 'single') {
    return runtimeTuner.avgDecodeMs > 20 ? 'speed' : 'balanced';
  }

  // Multi mode: prefer ultra when native detector is strong or decode is slow.
  if (runtimeTuner.nativeHitRate > 0.4 || runtimeTuner.avgDecodeMs > 16) {
    return 'ultra';
  }
  return 'distance';
}

type AttemptPlan = {
  useROI: boolean;
  timeoutMs: number;
  scaleMultiplier: number;
  frameSkip: number;
};

function resolveQualityTier(requested: DecodeQROptions['qualityTier']): 'low' | 'balanced' | 'turbo' {
  if (requested && requested !== 'auto') return requested;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as any).deviceMemory ?? 4;
  if (cores <= 4 || memory <= 4) return 'low';
  if (cores >= 8 && memory >= 8) return 'turbo';
  return 'balanced';
}

function buildAttemptPlan(
  mode: 'single' | 'multi',
  priority: NonNullable<DecodeQROptions['priority']>,
  tier: ReturnType<typeof resolveQualityTier>,
  pipeline: 'standard' | 'turbo',
): AttemptPlan[] {
  if (priority === 'speed') {
    return [{ useROI: true, timeoutMs: 8, scaleMultiplier: 0.9, frameSkip: mode === 'multi' ? 1 : 2 }];
  }

  if (pipeline === 'turbo') {
    if (priority === 'ultra' || tier === 'turbo') {
      return [
        { useROI: true, timeoutMs: 8, scaleMultiplier: 1.0, frameSkip: 1 },
        { useROI: false, timeoutMs: 12, scaleMultiplier: 1.15, frameSkip: 1 },
        { useROI: false, timeoutMs: 18, scaleMultiplier: 1.3, frameSkip: 1 },
        { useROI: false, timeoutMs: 26, scaleMultiplier: 1.45, frameSkip: 1 },
      ];
    }

    if (tier === 'balanced') {
      return [
        { useROI: true, timeoutMs: 10, scaleMultiplier: 1.0, frameSkip: mode === 'multi' ? 1 : 2 },
        { useROI: false, timeoutMs: 16, scaleMultiplier: 1.2, frameSkip: 1 },
        { useROI: false, timeoutMs: 24, scaleMultiplier: 1.35, frameSkip: 1 },
      ];
    }
  }

  if (priority === 'distance') {
    return [
      { useROI: true, timeoutMs: 12, scaleMultiplier: 1.0, frameSkip: mode === 'multi' ? 1 : 2 },
      { useROI: false, timeoutMs: 18, scaleMultiplier: 1.15, frameSkip: 1 },
      { useROI: false, timeoutMs: 28, scaleMultiplier: 1.3, frameSkip: 1 },
    ];
  }

  return [
    { useROI: true, timeoutMs: 10, scaleMultiplier: 1.0, frameSkip: mode === 'multi' ? 1 : 2 },
    { useROI: false, timeoutMs: 16, scaleMultiplier: 1.1, frameSkip: 1 },
  ];
}

async function decodeWithZxingAttempts(video: HTMLVideoElement, attempts: AttemptPlan[]) {
  let result: Awaited<ReturnType<typeof decode>> | null = null;
  for (const attempt of attempts) {
    const imageData = attempt.useROI
      ? extractROI(video, true, {
          frameSkip: attempt.frameSkip,
          scaleMultiplier: attempt.scaleMultiplier,
        })
      : extractFrame(video, true, {
          frameSkip: attempt.frameSkip,
          scaleMultiplier: attempt.scaleMultiplier,
        });

    if (!imageData) continue;
    result = await decode(imageData, attempt.timeoutMs);
    if (result) break;
  }
  return result;
}

export interface DecodeQROptions {
  mode?: 'single' | 'multi';
  priority?: 'speed' | 'balanced' | 'distance' | 'ultra';
  pipeline?: 'standard' | 'turbo';
  qualityTier?: 'auto' | 'low' | 'balanced' | 'turbo';
}

/**
 * Decode single QR code from video
 * Uses GPU acceleration + ROI prediction
 */
export async function decodeQR(
  video: HTMLVideoElement,
  options: DecodeQROptions = {}
): Promise<QRDecodeResult | null> {
  const monitor = getMonitor();
  const mode = options.mode ?? 'single';
  const priority = pickAdaptivePriority(mode, options.priority);
  const qualityTier = resolveQualityTier(options.qualityTier ?? 'auto');
  const pipeline = options.pipeline ?? (mode === 'multi' ? 'turbo' : 'standard');
  
  monitor.startScan();
  monitor.updateFPS();

  const startTime = performance.now();

  try {
    const attempts = buildAttemptPlan(mode, priority, qualityTier, pipeline);

    // Turbo race: native detector and ZXing run concurrently.
    if (pipeline === 'turbo' && (mode === 'multi' || priority === 'ultra')) {
      const nativePromise = detectWithBarcodeDetector(video).then((results) =>
        results.length > 0 ? ({ type: 'native' as const, payload: results[0], count: results.length }) : null
      );
      const zxingPromise = decodeWithZxingAttempts(video, attempts).then((result) =>
        result ? ({ type: 'zxing' as const, payload: result }) : null
      );
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 36));

      const first = await Promise.race([nativePromise, zxingPromise, timeoutPromise]);
      if (first?.type === 'native') {
        updateRuntimeTuner(performance.now() - startTime, true);
        monitor.endScan(first.count);
        setDecodeTime(performance.now() - startTime);
        return first.payload;
      }
      if (first?.type === 'zxing') {
        const result = first.payload;
        // continue from shared finalize path below
        const cached = cache.get(result.text);
        if (cached) {
          monitor.endScan(0);
          setDecodeTime(performance.now() - startTime);
          return cached;
        }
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

        const corners = result.points;
        const qrSize = corners.length >= 2
          ? Math.sqrt(
              Math.pow(corners[1].x - corners[0].