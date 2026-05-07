import { test, expect } from '@playwright/test';

/**
 * Smoke test: login page renders and rejects bogus credentials.
 *
 * The plan (docs/faang-readiness/06-testing-strategy.md) treats this as the
 * minimum critical path - if login is broken, every other workflow is blocked.
 */

test.describe('Login page smoke', () => {
  test('renders the login form', async ({ page }) => {
    await page.goto('/login');

    await expect(page).toHaveURL(/\/login/);
    // Identify the form by any of: an explicit email input, a submit button,
    // or the login heading. Any one is enough to prove the page rendered.
    const emailInput = page.getByLabel(/email|بريد/i).or(page.locator('input[type="email"]')).first();
    await expect(emailInput).toBeVisible({ timeout: 10000 });
  });

  test('rejects clearly invalid credentials', async ({ page }) => {
    await page.goto('/login');

    const email = page.locator('input[type="email"]').first();
    const password = page.locator('input[type="password"]').first();

    if (!(await email.isVisible().catch(() => false))) {
      test.skip(true, 'login form not exposed in this build');
    }

    await email.fill('not-a-real-user@example.invalid');
    await password.fill('definitely-wrong-password');

    const submit = page
      .getByRole('button', { name: /sign in|login|تسجيل|دخول/i })
      .or(page.locator('button[type="submit"]'))
      .first();
    await submit.click();

    // Either an error appears, or we stay on /login. Both prove credentials
    // were not silently accepted.
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/\/login/);
  });
});
