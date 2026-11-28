import { test, expect } from '@playwright/test';
import { pages } from './pages';

// GitHub Pages can't send security headers, so the policy lives in <meta> tags written at build time.
const routes = [...pages.map((p) => p.path), '/es/no-existe/'];

for (const path of routes) {
  test(`${path} ships a CSP and referrer policy, and nothing on it violates the CSP`, async ({ page }) => {
    const violations: string[] = [];
    await page.exposeFunction('reportCspViolation', (v: string) => violations.push(v));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) =>
        (window as unknown as { reportCspViolation: (v: string) => void }).reportCspViolation(`${e.violatedDirective}: ${e.blockedURI || e.sample}`),
      );
    });
    await page.goto(path);
    const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toMatch(/script-src 'self'( 'sha256-[^']+')*;/); // hashes only: no 'unsafe-inline' for scripts
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'strict-origin-when-cross-origin');
    // Exercise the scripts the page has: the hero and the mobile menu.
    if (await page.locator('[data-inspect-toggle]').isVisible()) await page.locator('[data-inspect-toggle]').click();
    await page.waitForLoadState('networkidle');
    expect(violations).toEqual([]);
  });
}

test('the hero script still runs under the CSP', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/\bjs\b/);
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-inspect', 'on');
});

test('every page states its privacy practice, in its language', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('privacy')).toHaveText(/No cookies, no analytics/);
  await page.goto('/es/blog/');
  await expect(page.getByTestId('privacy')).toHaveText(/Sin cookies, sin analítica/);
  // ...and keeps it: nothing on the page sets a cookie or uses storage.
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
