import { test, expect, Page } from '@playwright/test';

// Test accounts from login page (src/app/login/page.tsx)
const TEST_ACCOUNTS = [
  { 
    email: 'ahmed.harthi@school.om', 
    password: 'Teacher123!', 
    role: 'teacher',
    name: 'Ahmed Al-Harthi',
    nameAr: 'أحمد الحارثي'
  },
  { 
    email: 'fatima.saeedi@school.om', 
    password: 'Teacher123!', 
    role: 'teacher',
    name: 'Fatima Al-Saeedi',
    nameAr: 'فاطمة السعيدي'
  },
  { 
    email: 'mohammed.balushi@school.om', 
    password: 'Teacher123!', 
    role: 'teacher',
    name: 'Mohammed Al-Balushi',
    nameAr: 'محمد البلوشي'
  },
  { 
    email: 'abdullah.hinai@school.om', 
    password: 'teacher123', 
    role: 'principal',
    name: 'Abdullah Al-Hinai',
    nameAr: 'عبدالله الهنائي'
  },
  { 
    email: 'salim.rashidi@school.om', 
    password: 'teacher123', 
    role: 'absence_officer',
    name: 'Salim Al-Rashidi',
    nameAr: 'سالم الراشدي'
  },
  { 
    email: 'maryam.balushi@school.om', 
    password: 'teacher123', 
    role: 'student_affairs',
    name: 'Maryam Al-Balushi',
    nameAr: 'مريم البلوشي'
  },
];

// All dashboard routes from src/app/dashboard/
const DASHBOARD_ROUTES = [
  '/dashboard',
  '/dashboard/absences',
  '/dashboard/active-exits',
  '/dashboard/analytics',
  '/dashboard/attendance',
  '/dashboard/attendance-officer',
  '/dashboard/behavior',
  '/dashboard/cards',
  '/dashboard/exits',
  '/dashboard/features',
  '/dashboard/find-student',
  '/dashboard/health-cards',
  '/dashboard/history',
  '/dashboard/late-returns',
  '/dashboard/live-movement',
  '/dashboard/principal',
  '/dashboard/print-all',
  '/dashboard/print-student',
  '/dashboard/profile',
  '/dashboard/referrals',
  '/dashboard/reports',
  '/dashboard/scanner',
  '/dashboard/schedule',
  '/dashboard/settings',
  '/dashboard/sponsors',
  '/dashboard/student-affairs',
  '/dashboard/students',
  '/dashboard/support',
  '/dashboard/teacher',
];

// Scanner modes from project docs
const SCANNER_MODES = [
  'attendance',
  'exit',
  'exit_return',
  'bus_checkin',
  'trust_verify'
];

/**
 * Login helper with proper error handling
 */
async function login(page: Page, email: string, password: string) {
  // Random delay to avoid Supabase lock contention
  await page.waitForTimeout(Math.random() * 500);
  
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  
  // Wait for login form using placeholder (visible in Arabic UI)
  await page.waitForSelector('input[placeholder*="ahmed"], input[placeholder*="اسم"]', { 
    timeout: 10000 
  });
  
  // Fill username
  const usernameInput = page.getByPlaceholder(/ahmed|اسم/).first();
  await usernameInput.fill(email);
  
  // Fill password
  const passwordInput = page.locator('input[type="password"]');
  await passwordInput.fill(password);
  
  // Submit
  await page.locator('button[type="submit"]').click();
  
  // Wait for redirect to dashboard
  try {
    await page.waitForURL('**/dashboard**', { timeout: 15000 });
  } catch (e) {
    console.error(`❌ Login failed for ${email}: ${e}`);
    throw e;
  }
  
  // Wait for page to be interactive
  await page.waitForLoadState('domcontentloaded');
  
  // Extra wait for Supabase auth to settle
  await page.waitForTimeout(500);
  
  console.log(`✅ Logged in as ${email}`);
}

/**
 * Click all visible, enabled buttons on page
 */
async function clickAllButtons(page: Page) {
  const buttons = await page.locator('button:visible').all();
  
  for (const btn of buttons) {
    try {
      const isDisabled = await btn.isDisabled();
      if (!isDisabled) {
        await btn.click({ timeout: 500, force: true });
        await page.waitForTimeout(50);
      }
    } catch {
      // Ignore click failures (modals, navigation, etc.)
    }
  }
}

/**
 * Test a single page: load, screenshot, click buttons
 */
async function testPage(page: Page, path: string, role: string, userName: string) {
  try {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    
    // Wait for page to be interactive
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    
    // Generate screenshot path
    const routeName = path.split('/').filter(Boolean).pop() || 'main';
    const screenshotPath = `test-results/screenshots/${role}/${userName}/${routeName}.png`;
    
    await page.screenshot({ 
      path: screenshotPath,
      fullPage: false,
      timeout: 10000,
    });
    
    // Click all buttons
    await clickAllButtons(page);
    
    // Verify page loaded successfully
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title).not.toContain('404');
    expect(title).not.toContain('500');
    expect(title).not.toContain('Error');
    
    console.log(`✅ ${role} (${userName}): ${path}`);
  } catch (e) {
    console.error(`❌ ${role} (${userName}): ${path} - ${e}`);
    throw e;
  }
}

// ============================================================================
// TEST SUITES
// ============================================================================

test.describe('All Roles - All Pages - All Buttons', () => {
  for (const account of TEST_ACCOUNTS) {
    test.describe(`${account.role} - ${account.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await login(page, account.email, account.password);
      });

      for (const route of DASHBOARD_ROUTES) {
        test(`${route}`, async ({ page }) => {
          await testPage(page, route, account.role, account.name);
        });
      }
    });
  }
});

// ============================================================================
// LOGIN PAGE TESTS
// ============================================================================

test.describe('Login Page', () => {
  test('Login page loads and shows all elements', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ 
      path: 'test-results/screenshots/login/login-main.png',
      timeout: 10000 
    });
    
    // Check for username input by placeholder
    const usernameInput = page.getByPlaceholder(/ahmed|اسم/);
    await expect(usernameInput).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // Test language toggle
    const langBtn = page.locator('button').filter({ hasText: /EN|AR/ }).first();
    if (await langBtn.isVisible()) {
      await langBtn.click();
      await page.screenshot({ 
        path: 'test-results/screenshots/login/login-lang-toggle.png',
        timeout: 10000
      });
    }
    
    // Test show password
    const eyeBtn = page.locator('button[aria-label*="password"], button svg').first();
    if (await eyeBtn.isVisible()) {
      await eyeBtn.click();
    }
    
    // Click all buttons
    await clickAllButtons(page);
  });

  test('Test accounts visible and clickable', async ({ page }) => {
    await page.goto('/login');
    
    // Click show test accounts button
    const testAccountsBtn = page.locator('button').filter({ 
      hasText: /حسابات التطوير|DEV ACCOUNTS/ 
    }).first();
    
    if (await testAccountsBtn.isVisible()) {
      await testAccountsBtn.click();
      await page.waitForTimeout(500);
      
      await page.screenshot({ 
        path: 'test-results/screenshots/login/test-accounts-visible.png',
        timeout: 10000
      });
      
      // Verify test account pills are visible
      for (const account of TEST_ACCOUNTS) {
        const accountPill = page.locator('button').filter({ 
          hasText: new RegExp(account.nameAr) 
        });
        
        if (await accountPill.isVisible()) {
          console.log(`✅ Test account visible: ${account.name}`);
        }
      }
    }
  });
});

// ============================================================================
// SCANNER TESTS
// ============================================================================

test.describe('Scanner - All Modes', () => {
  test.beforeEach(async ({ page }) => {
    // Use teacher account for scanner
    const teacher = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, teacher!.email, teacher!.password);
  });

  for (const mode of SCANNER_MODES) {
    test(`Scanner mode: ${mode}`, async ({ page }) => {
      await page.goto(`/dashboard/scanner?mode=${mode}`, { 
        waitUntil: 'domcontentloaded' 
      });
      
      await page.screenshot({ 
        path: `test-results/screenshots/scanner/scanner-${mode}.png`,
        timeout: 10000
      });
      
      await clickAllButtons(page);
      
      console.log(`✅ Scanner mode tested: ${mode}`);
    });
  }
});

// ============================================================================
// PRINCIPAL-SPECIFIC TESTS
// ============================================================================

test.describe('Principal Specific Pages', () => {
  test.beforeEach(async ({ page }) => {
    const principal = TEST_ACCOUNTS.find(a => a.role === 'principal');
    await login(page, principal!.email, principal!.password);
  });

  test('Principal dashboard', async ({ page }) => {
    await page.goto('/dashboard/principal', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ 
      path: 'test-results/screenshots/principal/principal-dashboard.png',
      timeout: 10000
    });
    await clickAllButtons(page);
  });

  test('Principal referrals page', async ({ page }) => {
    await page.goto('/dashboard/principal/referrals', { 
      waitUntil: 'domcontentloaded' 
    });
    await page.screenshot({ 
      path: 'test-results/screenshots/principal/principal-referrals.png',
      timeout: 10000
    });
    await clickAllButtons(page);
  });
});

// ============================================================================
// WIZARD FLOW TESTS
// ============================================================================

test.describe('Wizard Flows', () => {
  test('Behavior wizard flow', async ({ page }) => {
    const teacher = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, teacher!.email, teacher!.password);
    
    await page.goto('/dashboard/behavior', { waitUntil: 'domcontentloaded' });
    
    // Click new incident button
    const newBtn = page.locator('button').filter({ 
      hasText: /جديد|New|إضافة|Add/ 
    }).first();
    
    if (await newBtn.isVisible()) {
      await newBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ 
        path: 'test-results/screenshots/wizards/behavior-wizard.png',
        timeout: 10000
      });
      await clickAllButtons(page);
    }
  });

  test('Exit wizard flow', async ({ page }) => {
    const teacher = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, teacher!.email, teacher!.password);
    
    await page.goto('/dashboard/exits', { waitUntil: 'domcontentloaded' });
    
    const newBtn = page.locator('button').filter({ 
      hasText: /جديد|New|إضافة|Add/ 
    }).first();
    
    if (await newBtn.isVisible()) {
      await newBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ 
        path: 'test-results/screenshots/wizards/exit-wizard.png',
        timeout: 10000
      });
      await clickAllButtons(page);
    }
  });

  test('Print wizard', async ({ page }) => {
    const affairs = TEST_ACCOUNTS.find(a => a.role === 'student_affairs');
    await login(page, affairs!.email, affairs!.password);
    
    await page.goto('/dashboard/print-student', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ 
      path: 'test-results/screenshots/wizards/print-wizard.png',
      timeout: 10000
    });
    await clickAllButtons(page);
  });
});

// ============================================================================
// MODAL TESTS
// ============================================================================

test.describe('Modals and Dialogs', () => {
  test('Student profile modal', async ({ page }) => {
    const teacher = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, teacher!.email, teacher!.password);
    
    await page.goto('/dashboard/students', { waitUntil: 'domcontentloaded' });
    
    // Click first student row
    const studentRow = page.locator('tr, [role="row"]').nth(1);
    if (await studentRow.isVisible()) {
      await studentRow.click();
      await page.waitForTimeout(500);
      await page.screenshot({ 
        path: 'test-results/screenshots/modals/student-modal.png',
        timeout: 10000
      });
      await clickAllButtons(page);
    }
  });
});

// ============================================================================
// SETTINGS TESTS
// ============================================================================

test.describe('Settings - All Tabs', () => {
  test('Settings tabs navigation', async ({ page }) => {
    const principal = TEST_ACCOUNTS.find(a => a.role === 'principal');
    await login(page, principal!.email, principal!.password);
    
    await page.goto('/dashboard/settings', { waitUntil: 'domcontentloaded' });
    
    // Click all tab buttons
    const tabs = await page.locator('[role="tab"], button').all();
    for (let i = 0; i < Math.min(tabs.length, 10); i++) {
      try {
        await tabs[i].click({ timeout: 500 });
        await page.waitForTimeout(200);
        await page.screenshot({ 
          path: `test-results/screenshots/settings/settings-tab-${i}.png`,
          timeout: 10000
        });
      } catch {
        // Ignore tab click failures
      }
    }
    
    await clickAllButtons(page);
  });
});

// ============================================================================
// ANALYTICS & REPORTS TESTS
// ============================================================================

test.describe('Analytics and Reports', () => {
  test('Analytics charts', async ({ page }) => {
    const principal = TEST_ACCOUNTS.find(a => a.role === 'principal');
    await login(page, principal!.email, principal!.password);
    
    await page.goto('/dashboard/analytics', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000); // Wait for charts to render
    await page.screenshot({ 
      path: 'test-results/screenshots/analytics/analytics-full.png',
      fullPage: true,
      timeout: 10000
    });
    await clickAllButtons(page);
  });

  test('Reports generation', async ({ page }) => {
    const principal = TEST_ACCOUNTS.find(a => a.role === 'principal');
    await login(page, principal!.email, principal!.password);
    
    await page.goto('/dashboard/reports', { waitUntil: 'domcontentloaded' });
    await clickAllButtons(page);
    await page.screenshot({ 
      path: 'test-results/screenshots/reports/reports.png',
      timeout: 10000
    });
  });
});

// ============================================================================
// LIVE TRACKING TESTS
// ============================================================================

test.describe('Live Tracking', () => {
  test('Live movement tracking', async ({ page }) => {
    const teacher = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, teacher!.email, teacher!.password);
    
    await page.goto('/dashboard/live-movement', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    await page.screenshot({ 
      path: 'test-results/screenshots/tracking/live-movement.png',
      timeout: 10000
    });
    await clickAllButtons(page);
  });
});

// ============================================================================
// HEALTH CARDS TESTS
// ============================================================================

test.describe('Health Cards Management', () => {
  test('Health cards page', async ({ page }) => {
    const principal = TEST_ACCOUNTS.find(a => a.role === 'principal');
    await login(page, principal!.email, principal!.password);
    
    await page.goto('/dashboard/health-cards', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ 
      path: 'test-results/screenshots/health/health-cards.png',
      timeout: 10000
    });
    await clickAllButtons(page);
  });
});
