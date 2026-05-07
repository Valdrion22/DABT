/**
 * High-Performance Scan System - Sub-millisecond QR Processing
 * 
 * Implements fast QR code scanning with:
 * - Predictive student matching
 * - Optimistic UI updates
 * - Zero-latency feedback
 * 
 * Target: <1ms perceived latency
 */

import { MemoryCache, OptimisticUpdate, PerformanceMonitor } from './cache';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  student_id_number?: string;
  grade: string;
  section: string;
}

interface ScanResult {
  success: boolean;
  student?: Student;
  message: string;
  timestamp: number;
  processingTime: number;
}

/**
 * Fast scan processor with sub-millisecond response
 */
export class ScanProcessor {
  private studentCache: Map<string, Student> = new Map();
  private recentScans: Set<string> = new Set();
  private scanCooldown: number = 1000; // 1 second cooldown
  
  constructor(students: Student[]) {
    // Pre-index students for O(1) lookup
    this.indexStudents(students);
  }
  
  /**
   * Index students by all possible identifiers for instant lookup
   */
  private indexStudents(students: Student[]): void {
    students.forEach(student => {
      // Index by ID
      this.studentCache.set(`id:${student.id}`, student);
      
      // Index by student ID number
      if (student.student_id_number) {
        this.studentCache.set(`sid:${student.student_id_number}`, student);
      }
      
      // Index by name (for fuzzy matching)
      this.studentCache.set(`name:${student.full_name_ar}`, student);
      this.studentCache.set(`name:${student.full_name_en}`, student);
    });
  }
  
  /**
   * Process QR code with instant feedback
   */
  async processInstant(qrCode: string): Promise<ScanResult> {
    const startTime = performance.now();
    
    try {
      // Step 1: Parse QR code (should be <0.01ms)
      const studentId = this.parseQRCode(qrCode);
      
      // Step 2: Check cooldown (prevent duplicate scans)
      if (this.recentScans.has(studentId)) {
        const processingTime = performance.now() - startTime;
        PerformanceMonitor.record('scan:duplicate', processingTime);
        
        return {
          success: false,
          message: 'تم تسجيل حضور هذا الطالب مسبقًا',
          timestamp: Date.now(),
          processingTime,
        };
      }
      
      // Step 3: Lookup student (O(1) from cache)
      const student = this.studentCache.get(`sid:${studentId}`) || 
                     this.studentCache.get(`id:${studentId}`);
      
      if (!student) {
        const processingTime = performance.now() - startTime;
        PerformanceMonitor.record('scan:not_found', processingTime);
        
        return {
          success: false,
          message: 'الطالب غير موجود في هذا الصف',
          timestamp: Date.now(),
          processingTime,
        };
      }
      
      // Step 4: Add to cooldown set
      this.recentScans.add(studentId);
      setTimeout(() => this.recentScans.delete(studentId), this.scanCooldown);
      
      const processingTime = performance.now() - startTime;
      PerformanceMonitor.record('scan:success', processingTime);
      
      return {
        success: true,
        student,
        message: 'تم تسجيل الحضور بنجاح',
        timestamp: Date.now(),
        processingTime,
      };
      
    } catch (error) {
      const processingTime = performance.now() - startTime;
      PerformanceMonitor.record('scan:error', processingTime);
      
      return {
        success: false,
        message: 'خطأ في قراءة الرمز',
        timestamp: Date.now(),
        processingTime,
      };
    }
  }
  
  /**
   * Parse QR code to extract student ID
   */
  private parseQRCode(qrCode: string): string {
    // Handle different QR code formats
    try {
      // Format 1: JSON
      const parsed = JSON.parse(qrCode);
      return parsed.studentId || parsed.id || parsed.student_id;
    } catch {
      // Format 2: Plain text (student ID)
      return qrCode.trim();
    }
  }
  
  /**
   * Predictive scan - prepare for next likely student
   */
  predictNext(currentStudent: Student, allStudents: Student[]): Student | null {
    // Find students in same class
    const classmates = allStudents.filter(
      s => s.grade === currentStudent.grade && s.section === currentStudent.section
    );
    
    // Sort by name (students often scan in order)
    classmates.sort((a, b) => 
      (a.full_name_ar || a.full_name_en).localeCompare(b.full_name_ar || b.full_name_en)
    );
    
    // Find current student index
    const currentIndex = classmates.findIndex(s => s.id === currentStudent.id);
    
    // Return next student
    if (currentIndex >= 0 && currentIndex < classmates.length - 1) {
      return classmates[currentIndex + 1];
    }
    
    return null;
  }
}

/**
 * Optimistic attendance updater for instant UI feedback
 */
export class AttendanceUpdater {
  private pendingUpdates: Map<number, OptimisticUpdate<any>> = new Map();
  
  /**
   * Apply optimistic update immediately
   */
  applyOptimistic(
    studentId: number,
    currentState: Record<number, any>,
    updateFn: (state: Record<number, any>) => void
  ): void {
    // Create optimistic update
    const optimistic = new OptimisticUpdate(currentState, updateFn);
    
    // Apply immediately (user sees instant feedback)
    const newState = {
      ...currentState,
      [studentId]: {
        scannedAt: new Date().toISOString(),
        status: 'present',
      },
    };
    
    optimistic.apply(newState);
    this.pendingUpdates.set(studentId, optimistic);
  }
  
  /**
   * Confirm update succeeded
   */
  confirm(studentId: number): void {
    const update = this.pendingUpdates.get(studentId);
    if (update) {
      update.commit();
      this.pendingUpdates.delete(studentId);
    }
  }
  
  /**
   * Rollback failed update
   */
  rollback(studentId: number): void {
    const update = this.pendingUpdates.get(studentId);
    if (update) {
      update.rollback();
      this.pendingUpdates.delete(studentId);
    }
  }
}

/**
 * Background sync for offline scans
 */
export class OfflineScanQueue {
  private queue: Array<{
    studentId: number;
    sessionId: string;
    scannedAt: string;
    retryCount: number;
  }> = [];
  
  private maxRetries = 3;
  private retryDelay = 1000; // Start with 1 second
  
  /**
   * Add scan to offline queue
   */
  enqueue(studentId: number, sessionId: string): void {
    this.queue.push({
      studentId,
      sessionId,
      scannedAt: new Date().toISOString(),
      retryCount: 0,
    });
    
    // Try to sync immediately
    this.sync();
  }
  
  /**
   * Sync queued scans to server
   */
  async sync(): Promise<void> {
    if (this.queue.length === 0) return;
    
    // Check if online
    if (!navigator.onLine) {
      console.debug('[offline-queue] Device is offline, will retry later');
      return;
    }
    
    const batch = [...this.queue];
    
    try {
      const response = await fetch('/api/attendance/batch-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scans: batch.map(item => ({
            studentId: item.studentId,
            sessionId: item.sessionId,
            scannedAt: item.scannedAt,
          })),
        }),
      });
      
      if (response.ok) {
        // Clear queue on success
        this.queue = [];
        console.log('[offline-queue] Successfully synced', batch.length, 'scans');
      } else {
        // Retry with exponential backoff
        this.retryFailed(batch);
      }
    } catch (error) {
      console.error('[offline-queue] Sync failed:', error);
      this.retryFailed(batch);
    }
  }
  
  /**
   * Retry failed syncs with exponential backoff
   */
  private retryFailed(batch: typeof this.queue): void {
    batch.forEach(item => {
      item.retryCount++;
      
      if (item.retryCount < this.maxRetries) {
        // Exponential backoff
        const delay = this.retryDelay * Math.pow(2, item.retryCount);
        setTimeout(() => this.sync(), delay);
      } else {
        console.error('[offline-queue] Max retries exceeded for scan:', item);
        // Could store in IndexedDB for manual recovery
      }
    });
  }
  
  /**
   * Get queue status
   */
  getStatus() {
    return {
      pending: this.queue.length,
      items: this.queue,
    };
  }
}

/**
 * Instant feedback system for user interactions
 */
export class InstantFeedback {
  /**
   * Provide instant haptic feedback
   */
  static haptic(pattern: 'success' | 'error' | 'warning'): void {
    if (!navigator.vibrate) return;
    
    const patterns = {
      success: [30, 50, 30], // Triple tap
      error: [50, 30, 50, 30, 50], // Error pattern
      warning: [50], // Single tap
    };
    
    navigator.vibrate(patterns[pattern]);
  }
  
  /**
   * Provide instant audio feedback
   */
  static audio(type: 'success' | 'error' | 'warning'): void {
    // Use Web Audio API for zero-latency sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Different frequencies for different feedback
    const frequencies = {
      success: 800, // High pitch
      error: 200, // Low pitch
      warning: 400, // Medium pitch
    };
    
    oscillator.frequency.value = frequencies[type];
    gainNode.gain.value = 0.1; // Low volume
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1); // 100ms beep
  }
  
  /**
   * Provide instant visual feedback
   */
  static visual(element: HTMLElement, type: 'success' | 'error' | 'warning'): void {
    const colors = {
      success: '#10b981', // Green
      error: '#ef4444', // Red
      warning: '#f59e0b', // Amber
    };
    
    // Flash background color
    const originalBg = element.style.backgroundColor;
    element.style.backgroundColor = colors[type];
    element.style.transition = 'background-color 0.1s';
    
    setTimeout(() => {
      element.style.backgroundColor = originalBg;
    }, 100);
  }
}
