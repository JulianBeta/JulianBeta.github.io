import { test, expect } from '@playwright/test';

// Post-deploy smoke tests. CI runs only these (`--grep @live`) against https://julianbeta.github.io after
// every deploy; locally they run with the rest of the suite against the preview build.
// They check what must always hold, not what the last commit changed: the Pages CDN can serve the previous
// HTML for a few minutes after a deploy.

for (const [path, lang, h2] of [['/', 'en', 'Experience'], ['/es/', 'es', 'Experiencia']] as const) {
  test(`${path} serves the home page in its language @live`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Julian Betancourt');
    await expect(page.getByRole('heading', { name: h2 })).toBeVisible();
  });
}

for (const file of ['/cv/Julian-Betancourt-CV.pdf', '/cv/Julian-Betancourt-CV-ES.pdf']) {
  test(`${file} downloads as a PDF @live`, async ({ request }) => {
    const res = await request.get(file);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });
}

for (const path of ['/blog/', '/es/blog/', '/cv/', '/es/cv/', '/design-system/', '/es/design-system/']) {
  test(`${path} responds @live`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(200);
  });
}

for (const feed of ['/rss.xml', '/es/rss.xml']) {
  test(`${feed} is served @live`, async ({ request }) => {
    const res = await request.get(feed);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<rss');
  });
}

test('missing pages return 404 @live', async ({ request }) => {
  expect((await request.get('/this-page-does-not-exist/')).status()).toBe(404);
});

test('static assets load: styles, fonts, icons @live', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(failed).toEqual([]);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-family', /Oswald/);
});
