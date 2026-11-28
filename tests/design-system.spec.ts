import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const tokens = JSON.parse(readFileSync('src/data/design-system/tokens.json', 'utf8'));
const specs = readFileSync('src/data/design-system.ts', 'utf8');
const count = (pattern: RegExp) => [...specs.matchAll(pattern)].length;
const componentCount = count(/^    id: '/gm);
const logoCount = count(/\{ file: 'jb-mark-/g);
const pairCount = count(/^  \['[a-z-]+', '[a-z-]+'\],$/gm);
// If the source formatting changes, the regexes find 0 and the page checks below would pass on an empty page.
if (!componentCount || !logoCount || !pairCount) throw new Error(`Design-system source patterns no longer match (components ${componentCount}, logos ${logoCount}, pairs ${pairCount})`);

for (const path of ['/design-system/', '/es/design-system/']) {
  test.describe(`Design system ${path}`, () => {
    test('every documented color matches the CSS variable the site really uses', async ({ page }) => {
      await page.goto(path);
      const rows = page.locator('[data-color-token]');
      await expect(rows).toHaveCount(tokens.color.tokens.length);
      // The browser resolves both values, because the CSS minifier rewrites colors (#ff3366 becomes #f36).
      const pairs = await rows.evaluateAll((els) => {
        const probe = document.createElement('i');
        document.body.append(probe);
        const channels = (value: string) => {
          probe.style.color = '';
          probe.style.color = value;
          return getComputedStyle(probe).color.match(/[\d.]+/g)!.map(Number);
        };
        const live = getComputedStyle(document.documentElement);
        const result = els.map((el) => {
          const row = el as HTMLElement;
          return { token: row.dataset.colorToken!, documented: channels(row.dataset.dark!), live: channels(live.getPropertyValue(row.dataset.siteVar!)) };
        });
        probe.remove();
        return result;
      });
      for (const { token, documented, live } of pairs) {
        expect.soft(live.length, token).toBe(documented.length);
        // Alpha survives minifying only to 8 bits, so 0.12 can read back as 0.122.
        documented.forEach((channel, i) => expect.soft(Math.abs(channel - live[i]), `${token}: ${documented} vs ${live}`).toBeLessThan(0.01));
      }
    });

    test('documents every type style and every other token', async ({ page }) => {
      await page.goto(path);
      for (const group of tokens.type.groups) {
        for (const style of group.styles) await expect.soft(page.locator(`[data-type-style="${style.name}"]`), style.name).toHaveCount(1);
      }
      for (const family of [tokens.spacing, tokens.radius, tokens.shadow]) {
        for (const token of family.tokens) await expect.soft(page.locator(`[data-token="${token.name}"]`), token.name).toHaveCount(1);
      }
    });

    test('every allowed text pair reaches 4.5:1 in both themes, measured from the rendered colors', async ({ page }) => {
      await page.goto(path);
      // Measures each rendered sample (text over its background over the raised surface) with the WCAG formula,
      // independently of the build's own math, then checks the number the page prints agrees.
      const cells = await page.locator('[data-contrast]').evaluateAll((els) =>
        els.map((td) => {
          const rgba = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number).concat(1).slice(0, 4);
          const over = ([r, g, b, a]: number[], [br, bg, bb]: number[]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
          const lum = (rgb: number[]) => {
            const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const base = td.querySelector('.ds-pair')!;
          const sample = base.firstElementChild!;
          const ground = over(rgba(getComputedStyle(sample).backgroundColor), rgba(getComputedStyle(base).backgroundColor));
          const text = over(rgba(getComputedStyle(sample).color), ground);
          const [hi, lo] = [lum(text), lum(ground)].sort((a, b) => b - a);
          return { measured: (hi + 0.05) / (lo + 0.05), printed: Number((td as HTMLElement).dataset.contrast) };
        }),
      );
      expect(cells).toHaveLength(pairCount * 2);
      for (const { measured, printed } of cells) {
        expect.soft(measured).toBeGreaterThanOrEqual(4.5);
        expect.soft(Math.abs(measured - printed), `printed ${printed}, measured ${measured.toFixed(2)}`).toBeLessThan(0.05);
      }
    });

    test('every component has a live example or usage, and its code', async ({ page }) => {
      await page.goto(path);
      const docs = page.locator('[data-component]');
      await expect(docs).toHaveCount(componentCount);
      for (const doc of await docs.all()) {
        await expect.soft(doc.locator('.ds-code code')).not.toBeEmpty();
        await expect.soft(doc.locator('h4')).not.toBeEmpty();
      }
      await expect(page.locator('[data-component="role-switch"] .ds-example .role-switch')).toBeVisible();
    });

    test('every logo file loads', async ({ page }) => {
      await page.goto(path);
      const images = page.locator('.ds-logos img');
      await expect(images).toHaveCount(logoCount);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
    });

    test('the table of contents works on every screen size', async ({ page }) => {
      await page.goto(path);
      const toc = page.locator('.ds-toc');
      await expect(toc).toBeVisible();
      await toc.locator('a[href="#ds-motion"]').click();
      await expect(page).toHaveURL(/#ds-motion$/);
      await expect(page.locator('#ds-motion')).toBeInViewport();
    });

    test('live examples stop moving under reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const animated = await page.locator('.ds-example *').evaluateAll((els) => els.filter((el) => getComputedStyle(el).animationName !== 'none').length);
      expect(animated).toBe(0);
    });

    test('nothing overflows a 320px screen', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      // Polled: a late font load can change the width after the first read.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  });
}

test('the footer links to the design system in the page language', async ({ page }) => {
  await page.goto('/es/');
  await page.locator('footer').getByRole('link', { name: 'Sistema de diseño' }).click();
  await expect(page).toHaveURL(/\/es\/design-system\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sistema de diseño');
});

// Reduced motion covers the whole site, not only the hero and the design-system examples.
for (const path of ['/', '/es/', '/blog/']) {
  test(`${path} has no motion with reduced motion on`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const moving = await page.locator('body *').evaluateAll((els) =>
      els.filter((el) => {
        const cs = getComputedStyle(el);
        return cs.animationName !== 'none' || cs.transitionDuration.split(',').some((d) => parseFloat(d) > 0);
      }).map((el) => el.className.toString() || el.tagName),
    );
    expect(moving).toEqual([]);
    if (!isMobile && path !== '/blog/') {
      const button = page.locator('main .btn').first();
      await button.hover();
      await expect(button).toHaveCSS('transform', 'none');
    }
  });
}
