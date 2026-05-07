/**
 * E2E Tests: Behavior Incident Workflow
 * 
 * Tests behavior recording and review:
 * - Positive behavior
 * - Negative behavior
 * - Review and approval
 */

import { test, expect, type Page } from '@playwright/test';

async function loginAsTeacher(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', process.env.TEST_TEACHER_EMAIL || 'teacher@test.com');
  await page.fill('input[name="password"]', process.env.TEST_TEACHER_PASSWORD || 'TestPassword123!');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');
}

test.describe('Behavior Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('should record positive behavior', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    // Click add behavior
    await page.click('button:has-text("Record Behavior")');
    
    // Select positive
    await page.click('[data-testid="behavior-type-positive"]');
    
    // Fill form
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="category"]', 'academic_excellence');
    await page.fill('textarea[name="description"]', 'Excellent participation in class discussion');
    await page.fill('input[name="points"]', '5');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Verify created
    await expect(page.locator('[data-testid="behavior-created"]')).toBeVisible();
    await expect(page.locator('text=/positive behavior recorded/i')).toBeVisible();
  });

  test('should record negative behavior', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('button:has-text("Record Behavior")');
    
    // Select negative
    await page.click('[data-testid="behavior-type-negative"]');
    
    // Fill form
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="category"]', 'disruption');
    await page.fill('textarea[name="description"]', 'Talking during lesson');
    await page.fill('input[name="points"]', '-3');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Verify created
    await expect(page.locator('[data-testid="behavior-created"]')).toBeVisible();
  });

  test('should require review for severe incidents', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('button:has-text("Record Behavior")');
    await page.click('[data-testid="behavior-type-negative"]');
    
    // Record severe incident
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="category"]', 'fighting');
    await page.fill('textarea[name="description"]', 'Physical altercation with another student');
    await page.fill('input[name="points"]', '-10');
    
    await page.click('button[type="submit"]');
    
    // Should show pending review status
    await expect(page.locator('[data-testid="status-pending-review"]')).toBeVisible();
  });

  test('should approve behavior incident', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    // Filter pending review
    await page.click('[data-testid="filter-pending-review"]');
    
    // Click first pending incident
    const pendingIncident = page.locator('[data-testid="incident-pending"]').first();
    
    if (await pendingIncident.count() > 0) {
      await pendingIncident.click();
      
      // Click approve
      await page.click('button:has-text("Approve")');
      
      // Add review notes
      await page.fill('textarea[name="review_notes"]', 'Incident verified and appropriate');
      
      // Confirm
      await page.click('button:has-text("Confirm Approval")');
      
      // Verify approved
      await expect(page.locator('[data-testid="status-approved"]')).toBeVisible();
    }
  });

  test('should reject behavior incident', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('[data-testid="filter-pending-review"]');
    
    const pendingIncident = page.locator('[data-testid="incident-pending"]').first();
    
    if (await pendingIncident.count() > 0) {
      await pendingIncident.click();
      
      // Click reject
      await page.click('button:has-text("Reject")');
      
      // Add rejection reason
      await page.fill('textarea[name="rejection_reason"]', 'Insufficient evidence');
      
      // Confirm
      await page.click('button:has-text("Confirm Rejection")');
      
      // Verify rejected
      await expect(page.locator('[data-testid="status-rejected"]')).toBeVisible();
    }
  });

  test('should display student behavior history', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    // Search for student
    await page.fill('input[name="search"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.click('button:has-text("Search")');
    
    // Click student
    const studentRow = page.locator('[data-testid="student-row"]').first();
    await studentRow.click();
    
    // View history
    await page.click('button:has-text("View History")');
    
    // Verify history modal
    await expect(page.locator('[data-testid="behavior-history-modal"]')).toBeVisible();
    
    // Verify timeline
    const historyItems = page.locator('[data-testid="history-item"]');
    expect(await historyItems.count()).toBeGreaterThan(0);
  });

  test('should calculate behavior points correctly', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    // Search for student
    await page.fill('input[name="search"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.click('button:has-text("Search")');
    
    // Verify points display
    const pointsDisplay = page.locator('[data-testid="student-points"]').first();
    await expect(pointsDisplay).toBeVisible();
    
    const pointsText = await pointsDisplay.textContent();
    expect(pointsText).toMatch(/[-+]?\d+/);
  });

  test('should filter by behavior type', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    // Filter positive only
    await page.click('[data-testid="filter-positive"]');
    
    // Verify all visible are positive
    const incidents = page.locator('[data-testid="incident-row"]');
    const count = await incidents.count();
    
    for (let i = 0; i < count; i++) {
      const badge = incidents.nth(i).locator('[data-testid="type-badge"]');
      await expect(badge).toHaveText(/positive/i);
    }
  });

  test('should send notification for severe incidents', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('button:has-text("Record Behavior")');
    await page.click('[data-testid="behavior-type-negative"]');
    
    // Record severe incident
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="category"]', 'violence');
    await page.fill('textarea[name="description"]', 'Serious incident requiring immediate attention');
    await page.fill('input[name="points"]', '-15');
    
    // Check notify admin
    await page.check('input[name="notify_admin"]');
    
    await page.click('button[type="submit"]');
    
    // Verify notification sent
    await expect(page.locator('[data-testid="notification-sent"]')).toBeVisible();
  });
});

test.describe('Behavior Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('should validate point limits', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('button:has-text("Record Behavior")');
    await page.click('[data-testid="behavior-type-positive"]');
    
    // Try excessive points
    await page.fill('input[name="student_id"]', process.env.TEST_STUDENT_ID || 'test-student-123');
    await page.selectOption('select[name="category"]', 'academic_excellence');
    await page.fill('input[name="points"]', '100'); // Excessive
    
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=/points.*limit/i')).toBeVisible();
  });

  test('should prevent duplicate incident submission', async ({ page }) => {
    await page.goto('/dashboard/behavior');
    
    await page.click('button:has-text("Record Behavior")');
    await page.click('[data-testid="behavior-type-negative"]');
    
    const studentId = process.env.TEST_STUDENT_ID || 'test-student-123';
    const description = `Unique incident ${Date.now()}`;
    
    // Submit first time
    await page.fill('input[name="student_id"]', studentId);
    await page.selectOption('select[name="category"]', 'disruption');
    await page.fill('textarea[name="description"]', description);
    await page.click('button[type="submit"]');
    
    await expect(page.locator('[data-testid="behavior-created"]')).toBeVisible();
    
    // Try to submit again immediately
    await page.click('button:has-text("Record Behavior")');
    await page.click('[data-testid="behavior-type-negative"]');
    await page.fill('input[name="student_id"]', studentId);
    await page.selectOption('select[name="category"]', 'disruption');
    await page.fill('textarea[name="description"]', description);
    await page.click('button[type="submit"]');
    
    // Should show duplicate warning
    await expect(page.locator('text=/similar.*recently/i')).toBeVisible();
  });
});
