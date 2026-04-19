import { logger } from '@/lib/utils/logger';

/**
 * Real-Time Performance Monitor
 * Tracks and reports performance metrics
 */

interface PerformanceMetrics {
  qrDecodeTime: number[];
  listRenderTime: number[];
  frameRate: number;
  memoryUsage: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    qrDecodeTime: [],
    listRenderTime: [],
    frameRate: 0,
    memoryUsage: 0,
  };

  private maxSamples = 100;
  private lastFrameTime = 0;
  private frameCount = 0;

  /**
   * Record QR decode time
   */
  recordQRDecode(duration: number): void {
    this.metrics.qrDecodeTime.push(duration);
    if (this.metrics.qrDecodeTime.length > this.maxSamples) {
      this.metrics.qrDecodeTime.shift();
    }

    // Warn if exceeding target
    if (duration > 10) {
      logger.warn(`QR decode: ${duration.toFixed(1)}ms (target: <10ms)`);
    }
  }

  /**
   * Record list render time
   */
  recordListRender(duration: number): void {
    this.metrics.listRenderTime.push(duration);
    if (this.metrics.listRenderTime.length > this.maxSamples) {
      this.metrics.listRenderTime.shift();
    }

    // Warn if exceeding target
    if (duration > 10) {
      logger.warn(`List render: ${duration.toFixed(1)}ms (target: <10ms)`);
    }
  }

  /**
   * Update frame rate
   */
  updateFrameRate(): void {
    const now = performance.now();
    if (this.lastFrameTime > 0) {
      const delta = now - this.lastFrameTime;
      this.metrics.frameRate = 1000 / delta;
    }
    this.lastFrameTime = now;
    this.frameCount++;
  }

  /**
   * Update memory usage
   */
  updateMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize / 1048576; // MB
    }
  }

  /**
   * Get average metrics
   */
  getAverages() {
    return {
      avgQRDecode: this.average(this.metrics.qrDecodeTime),
      avgListRender: this.average(this.metrics.listRenderTime),
      p95QRDecode: this.percentile(this.metrics.qrDecodeTime, 95),
      p95ListRender: this.percentile(this.metrics.listRenderTime, 95),
      frameRate: this.metrics.frameRate,
      memoryUsage: this.metrics.memoryUsage,
    };
  }

  /**
   * Get performance report
   */
  getReport(): string {
    const avg = this.getAverages();
    
    return `
📊 Performance Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
QR Decode:
  Average: ${avg.avgQRDecode.toFixed(1)}ms
  P95: ${avg.p95QRDecode.toFixed(1)}ms
  Target: <10ms
  Status: ${avg.avgQRDecode < 10 ? '✅ PASS' : '❌ FAIL'}

List Render:
  Average: ${avg.avgListRender.toFixed(1)}ms
  P95: ${avg.p95ListRender.toFixed(1)}ms
  Target: <10ms
  Status: ${avg.avgListRender < 10 ? '✅ PASS' : '❌ FAIL'}

Frame Rate: ${avg.frameRate.toFixed(1)} fps
Memory: ${avg.memoryUsage.toFixed(1)} MB
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.metrics = {
      qrDecodeTime: [],
      listRenderTime: [],
      frameRate: 0,
      memoryUsage: 0,
    };
    this.lastFrameTime = 0;
    this.frameCount = 0;
  }

  private average(arr: number[]): number {
    if (arr.length === 0) return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  private percentile(arr: number[], p: number): number {
    if (arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[index];
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Global access for debugging
if (typeof window !== 'undefined') {
  (window as any).performanceMonitor = performanceMonitor;
}
