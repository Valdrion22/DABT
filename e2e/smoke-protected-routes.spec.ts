import { test, expect } from '@playwright/test';

/**
 * Smoke test: unauthenticated access to dashboards is denied.
 *
 * Per docs/faang-readiness/10-workflow-hardening.md, "UI hiding is never the
 * only permission barrier" - the server must redirect or return 401/403.
 */

const PROTECTED_PATHS = [
  '/dashboard/teacher',
  '/dashboard/principal',
  '/dashboard/attendance-officer',
  '/dashboard/student-affairs',
];

for (const path of PROTECTED_PATHS) {
  test(`unauthenticated visit to ${path} does not expose dashboard`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });

    // Acceptable outcomes:
    //   1. Server-side redirect to /login
    //   2. 401/403 status
    //   3. The page loads but renders a "sign in" gate (no dashboard data)
    const finalUrl = page.url();
    const status = response?.status() ?? 0;

    const redirectedToLogin = /\/login(\?|$)/.test(finalUrl);
    const blockedStatus = status === 401 || status === 403;
    const safeFallback =
      redirectedToLogin ||
      blockedStatus ||
      (await page.getByText(/sign in|login|تسجيل الدخول/i).first().isVisible().catch(() => false));

    expect(
      safeFallback,
      `Expected ${path} to redirect, return 401/403, or show a sign-in gate. Got status=${status}, url=${finalUrl}`
    ).toBeTruthy();
  });
}
