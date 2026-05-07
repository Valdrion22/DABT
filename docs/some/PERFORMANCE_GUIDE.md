# Performance Optimization Guide

## Quick Start

This guide shows how to use the performance optimization features in the attendance scanner.

---

## 1. Memory Cache

Fast in-memory caching for instant data access.

### Basic Usage

```typescript
import { MemoryCache } from '@/lib/performance/cache';

// Store data
MemoryCache.set('students:10-A', students, 30000); // 30 second TTL

// Retrieve data
const students = MemoryCache.get<Student[]>('students:10-A');

// Clear specific key
MemoryCache.invalidate('students:10-A');

// Clear pattern
MemoryCache.invalidatePattern('students:*');

// Clear all
MemoryCache.clear();
```

### Cache Configuration

```typescript
const CACHE_CONFIG = {
  STUDENT_LIST: 30000,      // 30 seconds
  ATTENDANCE_SESSION: 10000, // 10 seconds
  SCHEDULE: 60000,          // 1 minute
  USER_PROFILE: 300000,     // 5 minutes
};
```

---

## 2. Scan Processor

Fast QR code processing with optimistic updates.

### Basic Usage

```typescript
import { ScanProcessor } from '@/lib/performance/scan-processor';

// Initialize
const scanner = new ScanProcessor(students);

// Process scan
const result = await scanner.processInstant(qrCode);

if (result.success) {
  console.log('Student:', result.student);
  console.log('Processing time:', result.processingTime, 'ms');
}
```

### Optimistic Updates

```typescript
import { AttendanceUpdater } from '@/lib/performance/scan-processor';

const updater = new AttendanceUpdater();

// Apply optimistic update (instant UI feedback)
updater.applyOptimistic(studentId, currentState, updateFn);

// Confirm when server responds
updater.confirm(studentId);

// Or rollback if failed
updater.rollback(studentId);
```

---

## 3. Offline Queue

Handle scans when offline.

### Basic Usage

```typescript
import { OfflineScanQueue } from '@/lib/performance/scan-processor';

const queue = new OfflineScanQueue();

// Add scan to queue
queue.enqueue(studentId, sessionId);

// Sync when online
await queue.sync();

// Check status
const status = queue.getStatus();
console.log('Pending scans:', status.pending);
```

---

## 4. Instant Feedback

Provide immediate user feedback.

### Haptic Feedback

```typescript
import { InstantFeedback } from '@/lib/performance/scan-processor';

// Success pattern
InstantFeedback.haptic('success'); // Triple tap

// Error pattern
InstantFeedback.haptic('error'); // Error vibration

// Warning pattern
InstantFeedback.haptic('warning'); // Single tap
```

### Audio Feedback

```typescript
// Play success sound
InstantFeedback.audio('success'); // High pitch beep

// Play error sound
InstantFeedback.audio('error'); // Low pitch beep
```

### Visual Feedback

```typescript
// Flash element
const element = document.getElementById('scan-result');
InstantFeedback.visual(element, 'success'); // Flash green
```

---

## 5. Performance Monitoring

Track performance metrics.

### Record Metrics

```typescript
import { PerformanceMonitor } from '@/lib/performance/cache';

const start = performance.now();
// ... do work
const duration = performance.now() - start;

PerformanceMonitor.record('scan:success', duration);
```

### Get Statistics

```typescript
const stats = PerformanceMonitor.getStats('scan:success');

console.log({
  average: stats.avg,
  min: stats.min,
  max: stats.max,
  p50: stats.p50,  // Median
  p95: stats.p95,  // 95th percentile
  p99: stats.p99,  // 99th percentile
  count: stats.count,
});
```

### Get All Metrics

```typescript
const allStats = PerformanceMonitor.getAllStats();

Object.entries(allStats).forEach(([operation, stats]) => {
  console.log(`${operation}:`, stats.avg, 'ms');
});
```

---

## 6. Request Deduplication

Prevent duplicate API calls.

### Basic Usage

```typescript
import { deduplicatedFetch } from '@/lib/performance/cache';

// Multiple calls with same key will only execute once
const data1 = await deduplicatedFetch('students', () => fetchStudents());
const data2 = await deduplicatedFetch('students', () => fetchStudents());
// Only one actual fetch happens
```

---

## 7. Batch Processing

Process multiple items efficiently.

### Basic Usage

```typescript
import { BatchProcessor } from '@/lib/performance/cache';

// Create processor
const processor = new BatchProcessor(
  async (items) => {
    // Process all items at once
    return await processItems(items);
  },
  50,  // Batch size
  10   // Delay in ms
);

// Add items (they'll be batched automatically)
const result1 = await processor.add(item1);
const result2 = await processor.add(item2);
// ... items are processed in batches
```

---

## 8. Smart Preloading

Predict and preload data.

### Basic Usage

```typescript
import { SmartPreloader } from '@/lib/performance/cache';

// Learn navigation patterns
SmartPreloader.learn('/attendance', '/attendance/scanner');

// Predict next pages
const predictions = SmartPreloader.predict('/attendance');
console.log('User will likely visit:', predictions);

// Preload predicted pages
predictions.forEach(page => {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = page;
  document.head.appendChild(link);
});
```

---

## 9. Prefetch Attendance Data

Warm up cache before user needs it.

### Basic Usage

```typescript
import { prefetchAttendanceData } from '@/lib/performance/cache';

// Prefetch in background
await prefetchAttendanceData(schoolId, teacherId);

// Data will be cached and ready when needed
```

---

## Best Practices

### 1. Cache Appropriately
```typescript
// Short TTL for real-time data
MemoryCache.set('attendance:session', data, 10000); // 10s

// Longer TTL for static data
MemoryCache.set('school:config', data, 3600000); // 1 hour
```

### 2. Use Optimistic Updates
```typescript
// Update UI immediately
updateUI(newData);

// Sync to server in background
syncToServer(newData).catch(() => {
  // Rollback on error
  updateUI(oldData);
});
```

### 3. Handle Offline Mode
```typescript
if (!navigator.onLine) {
  // Queue for later
  offlineQueue.enqueue(data);
} else {
  // Send immediately
  await sendToServer(data);
}
```

### 4. Monitor Performance
```typescript
// Track all operations
const start = performance.now();
await operation();
PerformanceMonitor.record('operation', performance.now() - start);

// Review metrics regularly
const stats = PerformanceMonitor.getAllStats();
```

### 5. Provide Feedback
```typescript
// Always give instant feedback
InstantFeedback.haptic('success');
InstantFeedback.visual(element, 'success');

// Users should never wait without feedback
```

---

## Performance Targets

| Operation | Target | Typical |
|-----------|--------|---------|
| Cache access | <0.1ms | 0.01ms |
| Scan processing | <5ms | 1-2ms |
| Optimistic update | <1ms | 0.5ms |
| Haptic feedback | <1ms | 0.1ms |

---

## Troubleshooting

### Cache Not Working
```typescript
// Check if data is cached
const data = MemoryCache.get('key');
if (!data) {
  console.log('Cache miss - fetching from server');
}

// Check cache stats
const stats = MemoryCache.getStats();
console.log('Cache size:', stats.size);
```

### Slow Performance
```typescript
// Check performance metrics
const stats = PerformanceMonitor.getStats('operation');
if (stats.avg > 100) {
  console.warn('Operation is slow:', stats);
}
```

### Memory Leaks
```typescript
// Cache auto-cleans at 1000 entries
// But you can manually clear if needed
MemoryCache.clear();
```

---

## Examples

### Complete Scan Flow

```typescript
import { 
  ScanProcessor, 
  AttendanceUpdater,
  InstantFeedback,
  PerformanceMonitor 
} from '@/lib/performance/scan-processor';

// Initialize
const scanner = new ScanProcessor(students);
const updater = new AttendanceUpdater();

// Process scan
async function handleScan(qrCode: string) {
  const start = performance.now();
  
  // 1. Process scan
  const result = await scanner.processInstant(qrCode);
  
  // 2. Provide instant feedback
  if (result.success) {
    InstantFeedback.haptic('success');
    InstantFeedback.visual(element, 'success');
    
    // 3. Optimistic update
    updater.applyOptimistic(result.student!.id, attendance, setAttendance);
    
    // 4. Sync to server
    try {
      await syncToServer(result.student!.id);
      updater.confirm(result.student!.id);
    } catch (error) {
      updater.rollback(result.student!.id);
      InstantFeedback.haptic('error');
    }
  } else {
    InstantFeedback.haptic('error');
  }
  
  // 5. Track performance
  PerformanceMonitor.record('scan:complete', performance.now() - start);
}
```

---

**Version:** 2.0.0
**Last Updated:** May 6, 2026
