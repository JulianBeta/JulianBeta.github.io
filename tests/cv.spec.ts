import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectFontLoaded } from './fonts';
import { CVS, MANIFEST, cvFingerprint } from '../scripts/cv-fingerprint.mjs';

const cvs = [
  { path: '/cv/', lang: 'en', present: 'Present', certs: /Certifications/ },
  { path: '/es/cv/', lang: 'es', present: 'Actual', certs: /Certificaciones/ },
];

for (const { path, lang, present, certs } of cvs) {
  test.describe(`CV ${path}`, () => {
    test('reads as one column on a phone, without sideways scrolling', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await expect(page.locator('.two-col')).toHaveCSS('grid-template-columns', /^\S+px$/); // a single track
    });

    test('lists current role first and only certifications under education', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Julian Betancourt Cuervo');
      await expect(page.locator('.job').first()).toContainText('Perficient Latin America');
      await expect(page.locator('.job').first()).toContainText(present);
      await expect(page.getByRole('heading', { name: certs })).toBeVisible();
      await expect(page.locator('body')).not.toContainText(/UNAD|Universidad Nacional Abierta|High School|Bachillerato/i);
    });

    test('selected projects include the LLM eval project and no freelance collaborations', async ({ page }) => {
      await page.goto(path);
      const projects = page.locator('ul.projects');
      await expect(projects).toContainText('Coda');
      await expect(projects).toContainText(lang === 'en' ? 'In progress' : 'En progreso');
      await expect(projects.locator('a[href="https://github.com/JulianBeta/composition-coach-llm-evals"]')).toHaveCount(1);
      await expect(page.locator('body')).not.toContainText(/Laura Moth|Juan Pablo Huston|Gloria Norato|Collaborations|Colaboraciones/);
    });

    test('uses the brand fonts', async ({ page }) => {
      await page.goto(path);
      await expectFontLoaded(page, 'Oswald Variable');
      await expectFontLoaded(page, 'Nunito Variable');
      await expect(page.locator('h2').first()).toHaveCSS('font-family', /Oswald/);
      await expect(page.locator('main p').first()).toHaveCSS('font-family', /Nunito/);
    });

    test('is excluded from search engines', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    });

    test('has no WCAG A/AA accessibility violations', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });

    test('fits on two Letter pages when printed', async ({ page, browserName, isMobile }) => {
      test.skip(browserName !== 'chromium' || isMobile, 'PDF export is Chromium desktop only');
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const pdf = await page.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true });
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? [];
      expect(pages.length).toBeGreaterThan(0); // 0 would mean the PDF couldn't be read, not that it fits
      expect(pages.length).toBeLessThanOrEqual(2);
    });
  });
}

// The PDFs visitors download are committed files produced by `npm run cv`. These tests fail when they no longer
// match the current CV page, or when the committed file itself is longer than two pages.
// Device-independent, and the fingerprint must be taken exactly as `npm run cv` takes it: desktop Chromium,
// print media set before the page loads.
test.describe('committed CV PDFs', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Checked once, on desktop Chromium');
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));

  for (const { path, out } of CVS) {
    const file = out.split('/').pop()!;

    test(`${file} is up to date with ${path} (run "npm run cv" if this fails)`, async ({ page }) => {
      await page.emulateMedia({ media: 'print' });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(manifest[file]?.textSha256, `${file} fingerprint`).toBe(await cvFingerprint(page));
    });

    test(`${file} as committed fits on two pages`, async ({ request }) => {
      const pdf = await (await request.get(`/cv/${file}`)).body();
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? [];
      expect(pages.length, 'page objects found').toBeGreaterThan(0);
      expect(pages.length).toBeLessThanOrEqual(2);
    });
  }
});
