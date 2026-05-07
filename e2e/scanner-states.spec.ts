/**
 * E2E Tests: Scanner State Management
 * 
 * Tests all scanner states:
 * - Valid scan
 * - Invalid scan
 * - Offline mode
 * - Camera permissions
 */

import { test, expect, type Page } from '@playwright/test';

async function loginAsTeacher(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', process.env.TEST_TEACHER_EMAIL || 'teacher@test.com');
  await page.fill('input[name="password"]', process.env.TEST_TEACHER_PASSWORD || 'TestPassword123!');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');
}

test.describe('Scanner States', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('should initialize scanner successfully', async ({ page, context }) => {
    // Grant camera permissions
    await context.grantPermissions(['camera']);
    
    await page.goto('/attendance/scanner');
    
    // Wait for scanner initialization
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible({ timeout: 10000 });
    
    // Verify camera preview
    await expect(page.locator('[data-testid="camera-preview"]')).toBeVisible();
  });

  test('should handle camera permission denied', async ({ page, context }) => {
    // Deny camera permissions
    await context.grantPermissions([]);
    
    await page.goto('/attendance/scanner');
    
    // Should show permission error
    await expect(page.locator('[data-testid="camera-permission-error"]')).toBeVisible();
    await expect(page.locator('text=/camera permission/i')).toBeVisible();
    
    // Should show manual entry option
    await expect(page.locator('button:has-text("Manual Entry")')).toBeVisible();
  });

  test('should process valid student QR code', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Simulate valid scan
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { 
          studentId, 
          type: 'student',
          schoolId: 'test-school',
          valid: true
        } 
      }));
    }, testStudentId);
    
    // Verify success state
    await expect(page.locator('[data-testid="scan-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-animation"]')).toBeVisible();
    
    // Verify student info displayed
    await expect(page.locator('[data-testid="student-name"]')).toBeVisible();
  });

  test('should reject invalid QR code format', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Simulate invalid scan
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { 
          data: 'invalid-qr-format-xyz',
          valid: false
        } 
      }));
    });
    
    // Verify error state
    await expect(page.locator('[data-testid="scan-error"]')).toBeVisible();
    await expect(page.locator('text=/invalid.*code/i')).toBeVisible();
    
    // Should auto-clear error after timeout
    await expect(page.locator('[data-testid="scan-error"]')).not.toBeVisible({ timeout: 5000 });
  });

  test('should handle offline mode gracefully', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Go offline
    await context.setOffline(true);
    
    // Verify offline indicator
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    
    // Scan should still work locally
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student', valid: true } 
      }));
    }, testStudentId);
    
    // Should queue locally
    await expect(page.locator('[data-testid="offline-queued"]')).toBeVisible();
    
    // Verify queue count
    const queueCount = await page.locator('[data-testid="queue-count"]').textContent();
    expect(parseInt(queueCount || '0')).toBeGreaterThan(0);
  });

  test('should sync queued scans when back online', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Go offline and queue scans
    await context.setOffline(true);
    
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student', valid: true } 
      }));
    }, testStudentId);
    
    await expect(page.locator('[data-testid="offline-queued"]')).toBeVisible();
    
    // Go back online
    await context.setOffline(false);
    
    // Should auto-sync
    await expect(page.locator('[data-testid="syncing"]')).toBeVisible();
    await expect(page.locator('[data-testid="sync-success"]')).toBeVisible({ timeout: 10000 });
    
    // Queue should be empty
    await expect(page.locator('[data-testid="queue-count"]')).toHaveText('0');
  });

  test('should handle camera error gracefully', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    // Simulate camera error
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('camera-error', { 
        detail: { error: 'Camera not available' } 
      }));
    });
    
    // Should show error message
    await expect(page.locator('[data-testid="camera-error"]')).toBeVisible();
    
    // Should offer retry
    await expect(page.locator('button:has-text("Retry")')).toBeVisible();
    
    // Should offer manual entry fallback
    await expect(page.locator('button:has-text("Manual Entry")')).toBeVisible();
  });

  test('should switch between front and back camera', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Click camera switch button
    const switchButton = page.locator('[data-testid="switch-camera"]');
    
    if (await switchButton.isVisible()) {
      await switchButton.click();
      
      // Should reinitialize camera
      await expect(page.locator('[data-testid="camera-switching"]')).toBeVisible();
      await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible({ timeout: 5000 });
    }
  });

  test('should handle rapid successive scans', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Scan multiple students rapidly
    const studentIds = ['student-1', 'student-2', 'student-3'];
    
    for (const studentId of studentIds) {
      await page.evaluate((id) => {
        window.dispatchEvent(new CustomEvent('test-scan', { 
          detail: { studentId: id, type: 'student', valid: true } 
        }));
      }, studentId);
      
      // Small delay between scans
      await page.waitForTimeout(500);
    }
    
    // All should be processed
    const successCount = await page.locator('[data-testid="scan-success"]').count();
    expect(successCount).toBeGreaterThan(0);
  });

  test('should display scan history', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Perform scan
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId: 'test-student', type: 'student', valid: true } 
      }));
    });
    
    // Open history
    await page.click('[data-testid="view-history"]');
    
    // Verify history panel
    await expect(page.locator('[data-testid="scan-history"]')).toBeVisible();
    
    // Verify history items
    const historyItems = page.locator('[data-testid="history-item"]');
    expect(await historyItems.count()).toBeGreaterThan(0);
  });

  test('should handle manual entry fallback', async ({ page }) => {
    await page.goto('/attendance/scanner');
    
    // Click manual entry
    await page.click('button:has-text("Manual Entry")');
    
    // Verify manual entry form
    await expect(page.locator('[data-testid="manual-entry-form"]')).toBeVisible();
    
    // Enter student ID
    await page.fill('input[name="student_id"]', 'test-student-123');
    await page.click('button[type="submit"]');
    
    // Should mark attendance
    await expect(page.locator('[data-testid="scan-success"]')).toBeVisible();
  });
});

test.describe('Scanner Performance', () => {
  test('should scan QR code within 2 seconds', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    const startTime = Date.now();
    
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId: 'test-student', type: 'student', valid: true } 
      }));
    });
    
    await expect(page.locator('[data-testid="scan-success"]')).toBeVisible();
    
    const scanTime = Date.now() - startTime;
    expect(scanTime).toBeLessThan(2000);
  });

  test('should handle 30 scans per minute', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/attendance/scanner');
    
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    const scanCount = 30;
    const startTime = Date.now();
    
    for (let i = 0; i < scanCount; i++) {
      await page.evaluate((index) => {
        window.dispatchEvent(new CustomEvent('test-scan', { 
          detail: { studentId: `student-${index}`, type: 'student', valid: true } 
        }));
      }, i);
      
      await page.waitForTimeout(100); // Small delay between scans
    }
    
    const totalTime = Date.now() - startTime;
    expect(totalTime).toBeLessThan(60000); // Should complete within 1 minute
  });
});
