/**
 * Performance Metrics
 * Real-time monitoring system
 */

export interface Metrics {
  fps: number;
  processingMs: number;
  qrCount: number;
  cacheHitRate: number;
  scanStart: number;
  scanEnd: number;
}

class Monitor {
  private data: Metrics = {
    fps: 0,
    processingMs: 0,
    qrCount: 0,
    cacheHitRate: 0,
    scanStart: 0,
    scanEnd: 0
  };

  private fpsBuffer: number[] = [];
  private lastFrame: number = 0;

  startScan(): void {
    this.data.scanStart = performance.now();
  }

  endScan(count: number): void {
    this.data.scanEnd = performance.now();
    this.data.processingMs = this.data.scanEnd - this.data.scanStart;
    this.data.qrCount = count;
  }

  updateFPS(): void {
    const now = performance.now();
    
    if (this.lastFrame > 0) {
      const fps = 1000 / (now - this.lastFrame);
      this.fpsBuffer.push(fps);
      
      if (this.fpsBuffer.length > 10) {
        this.fpsBuffer.shift();
      }
      
      this.data.fps = this.fpsBuffer.reduce((a, b) => a + b, 0) / this.fpsBuffer.length;
    }
    
    this.lastFrame = now;
  }

  updateCacheHitRate(hits: number, total: number): void {
    this.data.cacheHitRate = total > 0 ? hits / total : 0;
  }

  getMetrics(): Metrics {
    return { ...this.data };
  }

  reset(): void {
    this.data = {
      fps: 0,
      processingMs: 0,
      qrCount: 0,
      cacheHitRate: 0,
      scanStart: 0,
      scanEnd: 0
    };
    this.fpsBuffer = [];
    this.lastFrame = 0;
  }
}

let monitor: Monitor | null = null;

export function getMonitor(): Monitor {
  if (!monitor) {
    monitor = new Monitor();
  }
  return monitor;
}

export function resetMonitor(): void {
  if (monitor) {
    monitor.reset();
  }
}
