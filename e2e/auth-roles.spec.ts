/**
 * E2E Tests: Authentication & Role-Based Access Control
 * 
 * Tests server-side role protection across all protected routes
 */

import { test, expect, type Page } from '@playwright/test';

const TEST_USERS = {
  admin: {
    email: process.env.TEST_ADMIN_EMAIL || 'admin@test.com',
    password: process.env.TEST_ADMIN_PASSWORD || 'TestPassword123!',
    role: 'admin'
  },
  teacher: {
    email: process.env.TEST_TEACHER_EMAIL || 'teacher@test.com',
    password: process.env.TEST_TEACHER_PASSWORD || 'TestPassword123!',
    role: 'teacher'
  },
  student_affairs: {
    email: process.env.TEST_SA_EMAIL || 'sa@test.com',
    password: process.env.TEST_SA_PASSWORD || 'TestPassword123!',
    role: 'student_affairs'
  }
};

async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard', { timeout: 10000 });
}

test.describe('Authentication & Authorization', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('should prevent access to admin routes for non-admin users', async ({ page }) => {
    await login(page, TEST_USERS.teacher.email, TEST_USERS.teacher.password);
    
    // Try to access admin-only route
    const response = await page.goto('/dashboard/settings');
    
    // Should either redirect or show 403
    const url = page.url();
    const status = response?.status();
    
    expect(
      url.includes('/dashboard') && !url.includes('/settings') || 
      status === 403
    ).toBeTruthy();
  });

  test('should allow admin access to all routes', async ({ page }) => {
    await login(page, TEST_USERS.admin.email, TEST_USERS.admin.password);
    
    const adminRoutes = [
      '/dashboard',
      '/dashboard/students',
      '/dashboard/attendance',
      '/dashboard/exits',
      '/dashboard/behavior',
      '/dashboard/settings'
    ];
    
    for (const route of adminRoutes) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
    }
  });

  test('should enforce role-based navigation menu', async ({ page }) => {
    await login(page, TEST_USERS.teacher.email, TEST_USERS.teacher.password);
    
    // Teachers should not see admin settings
    const settingsLink = page.locator('nav a[href="/dashboard/settings"]');
    await expect(settingsLink).toHaveCount(0);
  });

  test('should validate session on protected API routes', async ({ page }) => {
    // Make API call without authentication
    const response = await page.request.post('/api/attendance/mark', {
      data: { student_id: 'test', status: 'present' }
    });
    
    expect(response.status()).toBe(401);
  });

  test('should enforce CSRF protection on mutations', async ({ page }) => {
    await login(page, TEST_USERS.teacher.email, TEST_USERS.teacher.password);
    
    // Try to make mutation without CSRF token
    const response = await page.request.post('/api/behavior/create', {
      data: { student_id: 'test', type: 'positive' },
      headers: {
        // Intentionally omit CSRF token
      }
    });
    
    // Should fail without CSRF token
    expect([403, 401]).toContain(response.status());
  });
});

test.describe('Role Permission Matrix', () => {
  const routes = [
    { path: '/dashboard/students', roles: ['admin', 'teacher', 'student_affairs'] },
    { path: '/dashboard/attendance', roles: ['admin', 'teacher'] },
    { path: '/dashboard/exits', roles: ['admin', 'student_affairs'] },
    { path: '/dashboard/behavior', roles: ['admin', 'teacher'] },
    { path: '/dashboard/settings', roles: ['admin'] },
  ];

  for (const route of routes) {
    test(`${route.path} should be accessible only to: ${route.roles.join(', ')}`, async ({ page }) => {
      // Test each user type
      for (const [userType, userData] of Object.entries(TEST_USERS)) {
        await login(page, userData.email, userData.password);
        
        const response = await page.goto(route.path);
        const shouldHaveAccess = route.roles.includes(userData.role);
        
        if (shouldHaveAccess) {
          expect(response?.status()).toBe(200);
        } else {
          expect([403, 302]).toContain(response?.status());
        }
        
        // Logout
        await page.goto('/logout');
      }
    });
  }
});
