/**
 * E2E Tests: Attendance Core Workflow
 * 
 * Tests the complete attendance lifecycle:
 * - Session creation
 * - Student scanning
 * - Status updates
 * - Reconciliation
 */

import { test, expect, type Page } from '@playwright/test';

async function loginAsTeacher(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', process.env.TEST_TEACHER_EMAIL || 'teacher@test.com');
  await page.fill('input[name="password"]', process.env.TEST_TEACHER_PASSWORD || 'TestPassword123!');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');
}

test.describe('Attendance Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('should create attendance session', async ({ page }) => {
    await page.goto('/dashboard/attendance');
    
    // Click start session button
    await page.click('button:has-text("Start Session")');
    
    // Verify session created
    await expect(page.locator('[data-testid="session-active"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-timer"]')).toBeVisible();
  });

  test('should scan student QR code and mark present', async ({ page }) => {
    await page.goto('/attendance/scanner');
    
    // Wait for scanner to initialize
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible({ timeout: 10000 });
    
    // Simulate QR scan (in real test, would use camera simulation)
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    
    // Trigger scan via test interface
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student' } 
      }));
    }, testStudentId);
    
    // Verify success feedback
    await expect(page.locator('[data-testid="scan-success"]')).toBeVisible();
    await expect(page.locator('text=/marked present/i')).toBeVisible();
  });

  test('should handle duplicate scan within same period', async ({ page }) => {
    await page.goto('/attendance/scanner');
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    
    // First scan
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student' } 
      }));
    }, testStudentId);
    
    await expect(page.locator('[data-testid="scan-success"]')).toBeVisible();
    
    // Second scan (duplicate)
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student' } 
      }));
    }, testStudentId);
    
    // Should show already marked message
    await expect(page.locator('text=/already marked/i')).toBeVisible();
  });

  test('should update attendance status (present to absent)', async ({ page }) => {
    await page.goto('/dashboard/attendance');
    
    // Find a student row
    const studentRow = page.locator('[data-testid="student-row"]').first();
    await studentRow.click();
    
    // Open status dropdown
    await page.click('[data-testid="status-dropdown"]');
    
    // Select absent
    await page.click('[data-testid="status-absent"]');
    
    // Verify update
    await expect(page.locator('[data-testid="status-badge"]:has-text("Absent")')).toBeVisible();
  });

  test('should reconcile attendance at end of period', async ({ page }) => {
    await page.goto('/dashboard/attendance');
    
    // End session
    await page.click('button:has-text("End Session")');
    
    // Should trigger reconciliation
    await expect(page.locator('[data-testid="reconciliation-modal"]')).toBeVisible();
    
    // Review unmarked students
    const unmarkedCount = await page.locator('[data-testid="unmarked-student"]').count();
    
    if (unmarkedCount > 0) {
      // Mark all as absent
      await page.click('button:has-text("Mark All Absent")');
    }
    
    // Confirm reconciliation
    await page.click('button:has-text("Confirm")');
    
    // Verify session closed
    await expect(page.locator('[data-testid="session-active"]')).not.toBeVisible();
  });

  test('should handle offline mode and sync when online', async ({ page, context }) => {
    await page.goto('/attendance/scanner');
    
    // Go offline
    await context.setOffline(true);
    
    // Scan student while offline
    const testStudentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    await page.evaluate((studentId) => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId, type: 'student' } 
      }));
    }, testStudentId);
    
    // Should queue locally
    await expect(page.locator('[data-testid="offline-queued"]')).toBeVisible();
    
    // Go back online
    await context.setOffline(false);
    
    // Should auto-sync
    await expect(page.locator('[data-testid="sync-success"]')).toBeVisible({ timeout: 10000 });
  });

  test('should display attendance statistics', async ({ page }) => {
    await page.goto('/dashboard/attendance');
    
    // Verify stats are displayed
    await expect(page.locator('[data-testid="stat-present"]')).toBeVisible();
    await expect(page.locator('[data-testid="stat-absent"]')).toBeVisible();
    await expect(page.locator('[data-testid="stat-late"]')).toBeVisible();
    
    // Verify percentages
    const presentPercent = await page.locator('[data-testid="stat-present"]').textContent();
    expect(presentPercent).toMatch(/\d+%/);
  });
});

test.describe('Attendance Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('should handle invalid QR code', async ({ page }) => {
    await page.goto('/attendance/scanner');
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Scan invalid QR
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId: 'invalid-format', type: 'unknown' } 
      }));
    });
    
    await expect(page.locator('[data-testid="scan-error"]')).toBeVisible();
    await expect(page.locator('text=/invalid.*code/i')).toBeVisible();
  });

  test('should handle student from different school', async ({ page }) => {
    await page.goto('/attendance/scanner');
    await expect(page.locator('[data-testid="scanner-ready"]')).toBeVisible();
    
    // Scan student from different school
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test-scan', { 
        detail: { studentId: 'other-school-student', schoolId: 'different-school' } 
      }));
    });
    
    await expect(page.locator('text=/not found.*school/i')).toBeVisible();
  });

  test('should prevent marking attendance outside class period', async ({ page }) => {
    // Set time to outside school hours (e.g., 11 PM)
    await page.addInitScript(() => {
      const mockDate = new Date();
      mockDate.setHours(23, 0, 0, 0);
      Date.now = () => mockDate.getTime();
    });
    
    await page.goto('/attendance/scanner');
    
    // Should show warning
    await expect(page.locator('text=/outside.*period/i')).toBeVisible();
  });
});
