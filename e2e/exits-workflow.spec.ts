/**
 * E2E Tests: Exit Request Workflow
 * 
 * Tests complete exit lifecycle:
 * - Create request
 * - Approve/reject
 * - Student return
 * - Overdue detection
 */

import { test, expect, type Page } from '@playwright/test';

async function loginAsStudentAffairs(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', process.env.TEST_SA_EMAIL || 'sa@test.com');
  await page.fill('input[name="password"]', process.env.TEST_SA_PASSWORD || 'TestPassword123!');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');
}

test.describe('Exit Request Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudentAffairs(page);
  });

  test('should create exit request', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Click create exit button
    await page.click('button:has-text("New Exit")');
    
    // Fill exit form
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="destination"]', 'clinic');
    await page.fill('textarea[name="reason"]', 'Medical appointment');
    await page.fill('input[name="expected_duration"]', '30');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Verify created
    await expect(page.locator('[data-testid="exit-created"]')).toBeVisible();
    await expect(page.locator('text=/exit request created/i')).toBeVisible();
  });

  test('should approve exit request', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Find pending exit
    const pendingExit = page.locator('[data-testid="exit-status-pending"]').first();
    await pendingExit.click();
    
    // Click approve
    await page.click('button:has-text("Approve")');
    
    // Confirm approval
    await page.click('button:has-text("Confirm")');
    
    // Verify approved
    await expect(page.locator('[data-testid="exit-status-approved"]')).toBeVisible();
  });

  test('should reject exit request with reason', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Find pending exit
    const pendingExit = page.locator('[data-testid="exit-status-pending"]').first();
    await pendingExit.click();
    
    // Click reject
    await page.click('button:has-text("Reject")');
    
    // Enter rejection reason
    await page.fill('textarea[name="rejection_reason"]', 'Insufficient documentation');
    
    // Confirm rejection
    await page.click('button:has-text("Confirm Rejection")');
    
    // Verify rejected
    await expect(page.locator('[data-testid="exit-status-rejected"]')).toBeVisible();
  });

  test('should mark student return', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Find approved exit
    const approvedExit = page.locator('[data-testid="exit-status-approved"]').first();
    await approvedExit.click();
    
    // Click mark return
    await page.click('button:has-text("Mark Return")');
    
    // Verify returned
    await expect(page.locator('[data-testid="exit-status-returned"]')).toBeVisible();
    
    // Verify return time recorded
    const returnTime = await page.locator('[data-testid="return-time"]').textContent();
    expect(returnTime).toBeTruthy();
  });

  test('should detect overdue exits', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Filter overdue
    await page.click('[data-testid="filter-overdue"]');
    
    // Verify overdue badge
    const overdueExits = page.locator('[data-testid="exit-overdue"]');
    const count = await overdueExits.count();
    
    if (count > 0) {
      // Click first overdue
      await overdueExits.first().click();
      
      // Verify overdue warning
      await expect(page.locator('[data-testid="overdue-warning"]')).toBeVisible();
      await expect(page.locator('text=/overdue by/i')).toBeVisible();
    }
  });

  test('should send notification on overdue exit', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Find overdue exit
    const overdueExit = page.locator('[data-testid="exit-overdue"]').first();
    
    if (await overdueExit.count() > 0) {
      await overdueExit.click();
      
      // Click send reminder
      await page.click('button:has-text("Send Reminder")');
      
      // Verify notification sent
      await expect(page.locator('[data-testid="notification-sent"]')).toBeVisible();
    }
  });

  test('should validate exit duration limits', async ({ page }) => {
    await page.goto('/dashboard/exits');
    await page.click('button:has-text("New Exit")');
    
    // Try to create exit with excessive duration
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="destination"]', 'clinic');
    await page.fill('input[name="expected_duration"]', '500'); // 500 minutes
    
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=/duration.*limit/i')).toBeVisible();
  });

  test('should prevent duplicate active exits', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    const studentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    
    // Create first exit
    await page.click('button:has-text("New Exit")');
    await page.fill('input[name="student_id"]', studentId);
    await page.selectOption('select[name="destination"]', 'clinic');
    await page.fill('textarea[name="reason"]', 'First exit');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('[data-testid="exit-created"]')).toBeVisible();
    
    // Try to create second exit for same student
    await page.click('button:has-text("New Exit")');
    await page.fill('input[name="student_id"]', studentId);
    await page.selectOption('select[name="destination"]', 'office');
    await page.fill('textarea[name="reason"]', 'Second exit');
    await page.click('button[type="submit"]');
    
    // Should show error
    await expect(page.locator('text=/already has.*active exit/i')).toBeVisible();
  });

  test('should display exit history', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Click on a student
    const studentRow = page.locator('[data-testid="student-row"]').first();
    await studentRow.click();
    
    // View history
    await page.click('button:has-text("View History")');
    
    // Verify history modal
    await expect(page.locator('[data-testid="exit-history-modal"]')).toBeVisible();
    
    // Verify history items
    const historyItems = page.locator('[data-testid="history-item"]');
    expect(await historyItems.count()).toBeGreaterThan(0);
  });
});

test.describe('Exit Workflow Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudentAffairs(page);
  });

  test('should handle exit request for non-existent student', async ({ page }) => {
    await page.goto('/dashboard/exits');
    await page.click('button:has-text("New Exit")');
    
    await page.fill('input[name="student_id"]', 'non-existent-student-999');
    await page.selectOption('select[name="destination"]', 'clinic');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('text=/student not found/i')).toBeVisible();
  });

  test('should auto-escalate severely overdue exits', async ({ page }) => {
    await page.goto('/dashboard/exits');
    
    // Filter severely overdue (>2 hours)
    await page.click('[data-testid="filter-severely-overdue"]');
    
    const severelyOverdue = page.locator('[data-testid="exit-severely-overdue"]');
    
    if (await severelyOverdue.count() > 0) {
      await severelyOverdue.first().click();
      
      // Verify escalation badge
      await expect(page.locator('[data-testid="escalated-badge"]')).toBeVisible();
    }
  });
});
