import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pages, builtRoutes, publishedPosts } from './pages';

for (const { path, lang, noindex, standalone } of pages) {
  test.describe(`${path}`, () => {
    test('has no WCAG A/AA accessibility violations', async ({ page }) => {
      // Entrance animations fade text in; scanning mid-fade would report false contrast failures.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });

    test('has SEO metadata and language alternates', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page).toHaveTitle(/Julian Betancourt Cuervo/);
      if (noindex) {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
        return;
      }
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://julianbeta.github.io${path}`);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href', `https://julianbeta.github.io${path}`);
    });

    test('every internal link resolves', async ({ page, request }) => {
      test.skip(!!standalone, 'Standalone page: its links are absolute, checked by the external link job');
      await page.goto(path);
      const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      const origin = new URL(page.url()).origin;
      const internal = [...new Set(hrefs.filter((h) => h.startsWith(origin)).map((h) => h.split('#')[0]))];
      expect(internal.length).toBeGreaterThan(0);
      for (const url of internal) {
        const res = await request.get(url);
        expect.soft(res.status(), url).toBe(200);
      }
    });

    test('in-page anchors target existing elements', async ({ page }) => {
      test.skip(!!standalone, 'Standalone page: no skip link or in-page anchors');
      await page.goto(path);
      const ids = await page.locator('a[href*="#"]').evaluateAll((as) =>
        as
          .map((a) => new URL((a as HTMLAnchorElement).href))
          .filter((u) => u.pathname === location.pathname && u.hash.length > 1)
          .map((u) => u.hash.slice(1)),
      );
      // Every page has at least the skip link (#main); zero would mean the check looked at nothing.
      expect(ids.length).toBeGreaterThan(0);
      for (const id of new Set(ids)) {
        await expect.soft(page.locator(`[id="${id}"]`), `#${id}`).toHaveCount(1);
      }
    });
  });
}

test('the 404 page links somewhere real and is not indexed', async ({ page, request }) => {
  await page.goto('/this-page-does-not-exist/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"], link[rel="alternate"][hreflang]')).toHaveCount(0);
  const hrefs = await page.locator('main a[href], [data-testid="lang-switch"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs).toContain(new URL('/es/', page.url()).href);
  await expect(page.getByTestId('lang-switch')).toHaveAttribute('href', '/es/');
  for (const href of new Set(hrefs)) expect.soft((await request.get(href)).status(), href).toBe(200);
});

test('every built route is listed in tests/pages.ts', () => {
  const listed = pages.map((p) => p.path).sort();
  expect(builtRoutes().sort()).toEqual(listed);
});

test('the 404 page has no WCAG A/AA accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/no-existe/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
});

test('unknown routes return the 404 page', async ({ request }) => {
  const res = await request.get('/this-page-does-not-exist/');
  expect(res.status()).toBe(404);
  expect(await res.text()).toContain('expected page, received nothing');
});

for (const feed of ['/rss.xml', '/es/rss.xml']) {
  test(`${feed} is a valid RSS feed listing posts`, async ({ request }) => {
    const res = await request.get(feed);
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain('<rss');
    expect(xml).toMatch(/<item>[\s\S]*<link>https:\/\/julianbeta\.github\.io\/.+<\/link>/);
    // One item per published post in that language: drafts stay out, nothing published is missing.
    expect(xml.match(/<item>/g)?.length).toBe(publishedPosts(feed.startsWith('/es/') ? 'es' : 'en'));
  });
}

// GitHub Pages serves the same 404 page for Spanish URLs, so it has to speak Spanish too.
test('a missing Spanish URL gets a Spanish message', async ({ page }) => {
  await page.goto('/es/no-existe/');
  const es = page.getByTestId('notfound-es');
  await expect(es).toHaveAttribute('lang', 'es');
  await expect(es.getByRole('heading')).toHaveText('Página esperada, no recibida');
  await expect(es.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/es/');
});

test('the sitemap lists every indexable route and nothing else; robots.txt points to it', async ({ request }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const sitemaps = [...index.matchAll(/<loc>https:\/\/julianbeta\.github\.io(\/[^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(sitemaps.length).toBeGreaterThan(0);
  const xml = (await Promise.all(sitemaps.map(async (s) => (await request.get(s)).text()))).join('');
  const listed = [...xml.matchAll(/<loc>https:\/\/julianbeta\.github\.io(\/[^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  expect(listed).toEqual(pages.filter((p) => !p.noindex).map((p) => p.path).sort());
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://julianbeta.github.io/sitemap-index.xml');
});

// Social cards and structured data: what LinkedIn, Slack and search engines show for a shared link.
for (const { path, noindex } of pages.filter((p) => !p.noindex)) {
  test(`${path} has social card metadata and structured data where it applies`, async ({ page }) => {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Julian Betancourt Cuervo/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    const isPost = /\/blog\/.+\//.test(path);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', isPost ? 'article' : 'website');
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.map((s) => JSON.parse(s)['@type']);
    if (isPost) {
      expect(types).toEqual(['BlogPosting']);
      await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content', /^\d{4}-\d{2}-\d{2}T/);
    } else if (path === '/' || path === '/es/') {
      expect(types).toEqual(['Person']);
    }
    expect(noindex).toBeUndefined();
  });
}
