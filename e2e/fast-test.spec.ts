import { test, expect, Page } from '@playwright/test';

const ACCOUNTS = [
  { user: 'ahmed.harthi@school.om', pass: 'Teacher123!', role: 'teacher' },
  { user: 'abdullah.hinai@school.om', pass: 'teacher123', role: 'principal' },
  { user: 'salim.rashidi@school.om', pass: 'teacher123', role: 'absence' },
  { user: 'maryam.balushi@school.om', pass: 'teacher123', role: 'affairs' },
];

const PAGES = [
  '/dashboard',
  '/dashboard/attendance',
  '/dashboard/behavior',
  '/dashboard/exits',
  '/dashboard/active-exits',
  '/dashboard/scanner',
  '/dashboard/students',
  '/dashboard/schedule',
  '/dashboard/analytics',
  '/dashboard/reports',
  '/dashboard/settings',
  '/dashboard/profile',
  '/dashboard/health-cards',
  '/dashboard/referrals',
  '/dashboard/cards',
  '/dashboard/print-student',
  '/dashboard/print-all',
  '/dashboard/find-student',
  '/dashboard/live-movement',
  '/dashboard/late-returns',
  '/dashboard/absences',
  '/dashboard/history',
  '/dashboard/sponsors',
  '/dashboard/support',
  '/dashboard/features',
  '/dashboard/attendance-officer',
  '/dashboard/principal',
];

async function quickLogin(page: Page, user: string, pass: string) {
  // Add small delay to avoid lock contention
  await page.waitForTimeout(Math.random() * 1000);
  
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  
  // Wait for login form - use placeholder which is visible in snapshot
  await page.waitForSelector('input[placeholder*="ahmed"], input[placeholder*="اسم"]', { timeout: 10000 });
  
  // Fill username (works with both text and email types)
  const usernameInput = page.getByPlaceholder(/ahmed|اسم/).first();
  await usernameInput.fill(user);
  
  // Fill password
  const passwordInput = page.locator('input[type="password"]');
  await passwordInput.fill(pass);
  
  // Submit and wait for navigation
  await page.locator('button[type="submit"]').click();
  
  // Wait for redirect to dashboard
  try {
    await page.waitForURL('**/dashboard**', { timeout: 15000 });
  } catch (e) {
    console.error(`Login failed for ${user}: ${e}`);
    throw e;
  }
  
  // Wait for page to be interactive
  await page.waitForLoadState('domcontentloaded');
  
  // Extra wait for Supabase auth to settle
  await page.waitForTimeout(500);
}

async function clickAllButtons(page: Page) {
  const buttons = await page.locator('button:visible').all();
  
  for (const btn of buttons) {
    try {
      const isDisabled = await btn.isDisabled();
      if (!isDisabled) {
        await btn.click({ timeout: 500, force: true });
        await page.waitForTimeout(50);
      }
    } catch {}
  }
}

async function testPage(page: Page, path: string, role: string) {
  try {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    
    // Wait for page to be interactive
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    
    const name = path.split('/').filter(Boolean).pop() || 'main';
    await page.screenshot({ 
      path: `test-results/${role}/${name}.png`,
      fullPage: false,
      timeout: 10000,
    });
    
    await clickAllButtons(page);
    
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title).not.toContain('404');
    expect(title).not.toContain('500');
  } catch (e) {
    console.log(`[${role}] ${path}: ${e}`);
    throw e;
  }
}

test.describe('All Roles - All Pages - All Buttons', () => {
  for (const acc of ACCOUNTS) {
    test.describe(acc.role, () => {
      test.beforeEach(async ({ page }) => {
        await quickLogin(page, acc.user, acc.pass);
      });

      for (const path of PAGES) {
        test(`${path}`, async ({ page }) => {
          await testPage(page, path, acc.role);
        });
      }
    });
  }
});

test('Login page - all elements', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/login/login-main.png', timeout: 10000 });
  
  // Check for username input by placeholder
  const usernameInput = page.getByPlaceholder(/ahmed|اسم/);
  await expect(usernameInput).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
  
  // Test language toggle
  const langBtn = page.locator('button').filter({ hasText: /EN|AR/ }).first();
  if (await langBtn.isVisible()) {
    await langBtn.click();
    await page.screenshot({ path: 'test-results/login/login-lang.png' });
  }
  
  // Test show password
  const eyeBtn = page.locator('button[aria-label*="password"], button svg').first();
  if (await eyeBtn.isVisible()) {
    await eyeBtn.click();
  }
  
  // Click all buttons
  await clickAllButtons(page);
});

test('Scanner - all modes', async ({ page }) => {
  await quickLogin(page, 'ahmed.harthi@school.om', 'Teacher123!');
  
  const modes = ['attendance', 'exit', 'exit_return', 'bus_checkin', 'trust_verify'];
  for (const mode of modes) {
    await page.goto(`/dashboard/scanner?mode=${mode}`, { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: `test-results/scanner/scanner-${mode}.png` });
    await clickAllButtons(page);
  }
});

test('Principal specific pages', async ({ page }) => {
  await quickLogin(page, 'abdullah.hinai@school.om', 'teacher123');
  
  const principalPages = [
    '/dashboard/principal',
    '/dashboard/principal/referrals',
  ];
  
  for (const path of principalPages) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const name = path.split('/').pop() || 'main';
    await page.screenshot({ path: `test-results/principal/principal-${name}.png` });
    await clickAllButtons(page);
  }
});

test('Behavior wizard flow', async ({ page }) => {
  await quickLogin(page, 'ahmed.harthi@school.om', 'Teacher123!');
  await page.goto('/dashboard/behavior', { waitUntil: 'domcontentloaded' });
  
  // Click new incident button
  const newBtn = page.locator('button').filter({ hasText: /جديد|New|إضافة/ }).first();
  if (await newBtn.isVisible()) {
    await newBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'test-results/wizards/behavior-wizard.png' });
    await clickAllButtons(page);
  }
});

test('Exit wizard flow', async ({ page }) => {
  await quickLogin(page, 'ahmed.harthi@school.om', 'Teacher123!');
  await page.goto('/dashboard/exits', { waitUntil: 'domcontentloaded' });
  
  const newBtn = page.locator('button').filter({ hasText: /جديد|New|إضافة/ }).first();
  if (await newBtn.isVisible()) {
    await newBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'test-results/wizards/exit-wizard.png' });
    await clickAllButtons(page);
  }
});

test('Student profile modal', async ({ page }) => {
  await quickLogin(page, 'ahmed.harthi@school.om', 'Teacher123!');
  await page.goto('/dashboard/students', { waitUntil: 'domcontentloaded' });
  
  // Click first student
  const studentRow = page.locator('tr, [role="row"]').nth(1);
  if (await studentRow.isVisible()) {
    await studentRow.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'test-results/modals/student-modal.png' });
    await clickAllButtons(page);
  }
});

test('Print wizard', async ({ page }) => {
  await quickLogin(page, 'maryam.balushi@school.om', 'teacher123');
  await page.goto('/dashboard/print-student', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/wizards/print-wizard.png' });
  await clickAllButtons(page);
});

test('Settings - all tabs', async ({ page }) => {
  await quickLogin(page, 'abdullah.hinai@school.om', 'teacher123');
  await page.goto('/dashboard/settings', { waitUntil: 'domcontentloaded' });
  
  // Click all tab buttons
  const tabs = await page.locator('[role="tab"], button').all();
  for (let i = 0; i < Math.min(tabs.length, 10); i++) {
    try {
      await tabs[i].click({ timeout: 500 });
      await page.waitForTimeout(200);
      await page.screenshot({ path: `test-results/settings/settings-tab-${i}.png` });
    } catch {}
  }
  
  await clickAllButtons(page);
});

test('Analytics charts', async ({ page }) => {
  await quickLogin(page, 'abdullah.hinai@school.om', 'teacher123');
  await page.goto('/dashboard/analytics', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/analytics/analytics-full.png', fullPage: true });
  await clickAllButtons(page);
});

test('Reports generation', async ({ page }) => {
  await quickLogin(page, 'abdullah.hinai@school.om', 'teacher123');
  await page.goto('/dashboard/reports', { waitUntil: 'domcontentloaded' });
  await clickAllButtons(page);
  await page.screenshot({ path: 'test-results/reports/reports.png' });
});

test('Live movement tracking', async ({ page }) => {
  await quickLogin(page, 'ahmed.harthi@school.om', 'Teacher123!');
  await page.goto('/dashboard/live-movement', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/tracking/live-movement.png' });
  await clickAllButtons(page);
});

test('Health cards management', async ({ page }) => {
  await quickLogin(page, 'abdullah.hinai@school.om', 'teacher123');
  await page.goto('/dashboard/health-cards', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/health/health-cards.png' });
  await clickAllButtons(page);
});
