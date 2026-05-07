import { test, expect } from '@playwright/test';

/**
 * Smoke test: public routes render without 5xx and the health endpoint
 * reports a parseable JSON status.
 *
 * Goal (docs/faang-readiness/08-observability-operations.md): a maintainer
 * can answer "is the app healthy right now?" by hitting one URL.
 */

const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/privacy',
  '/terms',
  '/support',
];

for (const route of PUBLIC_ROUTES) {
  test(`public route ${route} responds without 5xx`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response, `no response for ${route}`).not.toBeNull();
    const status = response!.status();
    expect(status, `${route} returned ${status}`).toBeLessThan(500);
  });
}

test('health endpoint returns JSON with a status field', async ({ request }) => {
  const response = await request.get('/api/health');
  // The endpoint may return 200 or 503 depending on dependency state, but it
  // MUST always return a JSON body with a known status string.
  const body = await response.json();
  expect(body).toHaveProperty('status');
  expect(['healthy', 'degraded', 'unhealthy']).toContain(body.status);
});
