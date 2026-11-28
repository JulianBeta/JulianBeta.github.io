import { readdirSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { tidyEsMonth, formatMonth } from '../src/data/i18n';
import { pages } from './pages';

const pairs = [
  ['/', '/es/'],
  ['/blog/', '/es/blog/'],
  ['/design-system/', '/es/design-system/'],
  ['/blog/why-this-site-tests-itself/', '/es/blog/por-que-este-sitio-se-prueba-a-si-mismo/'],
  ['/blog/a-certification-opens-a-window/', '/es/blog/una-certificacion-abre-una-ventana/'],
  ['/blog/276-attacks-defended-who-defended-them/', '/es/blog/276-ataques-defendidos-quien-los-defendio/'],
];

for (const [en, es] of pairs) {
  test(`language switch round-trips ${en} ⇄ ${es}`, async ({ page }) => {
    await page.goto(en);
    await page.getByTestId('lang-switch').click();
    await expect(page).toHaveURL(es);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    await page.getByTestId('lang-switch').click();
    await expect(page).toHaveURL(en);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
}

// A post's `translation` must name a published post in the other language; otherwise the language switch
// and the hreflang alternate point at a page that doesn't exist.
test('every blog translation points to a published post in the other language', () => {
  const read = (lang: string) =>
    readdirSync(`src/content/blog/${lang}`).filter((f) => f.endsWith('.md')).map((f) => {
      const src = readFileSync(`src/content/blog/${lang}/${f}`, 'utf8');
      return { slug: f.replace(/\.md$/, ''), draft: /^draft:\s*true\s*$/m.test(src), translation: src.match(/^translation:\s*'?([^'\n]+)'?\s*$/m)?.[1] };
    });
  const posts = { en: read('en'), es: read('es') };
  let checked = 0;
  for (const [lang, other] of [['en', 'es'], ['es', 'en']] as const) {
    for (const post of posts[lang].filter((p) => !p.draft && p.translation)) {
      const target = posts[other].find((p) => p.slug === post.translation);
      expect.soft(target, `${lang}/${post.slug} → ${other}/${post.translation}`).toBeDefined();
      expect.soft(target?.draft, `${other}/${post.translation} is a draft`).toBe(false);
      checked++;
    }
  }
  expect(checked).toBeGreaterThan(0);
});

// Accessible names are read aloud: on a Spanish page they must be Spanish too.
const englishOnlyLabels = ['Main', 'Stack', 'Email', 'Menu', 'Show role', 'Playwright locator'];
for (const { path } of pages.filter((p) => p.lang === 'es')) {
  test(`${path} has no English-only labels`, async ({ page }) => {
    await page.goto(path);
    const labels = await page.locator('[aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!));
    const names = await page.locator('nav, .social-link').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.textContent!.trim()));
    expect([...labels, ...names].filter((l) => englishOnlyLabels.includes(l))).toEqual([]);
  });
}

test('Spanish months read like the English ones', () => {
  expect(tidyEsMonth('sept de 2026')).toBe('Sept 2026');
  expect(tidyEsMonth('sept. de 2026')).toBe('Sept 2026');
  expect(formatMonth('2026-01', 'es')).toBe('Ene 2026');
  expect(formatMonth('2026-01', 'en')).toBe('Jan 2026');
});

test('mixed-language text is marked up for screen readers', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#skills .chips[lang="en"]').first()).toBeVisible();
  await expect(page.locator('.certs strong[lang="en"]')).not.toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('.certs strong[lang="es"]')).toHaveCount(1);
});
