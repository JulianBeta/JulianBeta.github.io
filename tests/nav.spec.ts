import { test, expect } from '@playwright/test';
import { mainNav } from './nav';

const links = {
  en: ['About', 'Experience', 'Projects', 'Collaborations', 'Blog', 'Contact'],
  es: ['Sobre mí', 'Experiencia', 'Proyectos', 'Colaboraciones', 'Blog', 'Contacto'],
};

for (const [lang, path, label, menu] of [['en', '/blog/', 'Main', 'Menu'], ['es', '/es/blog/', 'Principal', 'Menú']] as const) {
  test.describe(`main navigation (${lang})`, () => {
    test('offers every section in one visible navigation', async ({ page, isMobile }) => {
      await page.goto(path);
      const toggle = page.getByRole('button', { name: menu });
      if (isMobile) {
        await expect(page.locator('.nav-desktop')).toBeHidden();
        await expect(toggle).toBeVisible();
      } else {
        await expect(toggle).toBeHidden();
      }
      const nav = await mainNav(page, isMobile, label);
      await expect(nav).toHaveCount(1);
      await expect(nav.getByRole('link')).toHaveText(links[lang]);
    });

    test('the footer links to the blog and the design system', async ({ page }) => {
      await page.goto(path.replace('blog/', ''));
      const footer = page.locator('.site-footer');
      await expect(footer.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', lang === 'en' ? '/blog/' : '/es/blog/');
      await expect(footer.getByRole('link', { name: lang === 'en' ? 'Design system' : 'Sistema de diseño' })).toBeVisible();
    });
  });
}

test.describe('mobile menu', () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'The menu exists only on small screens'));

  test('opens, closes with Escape and returns focus to the button', async ({ page, browserName }) => {
    await page.goto('/blog/');
    const toggle = page.getByTestId('menu-toggle');
    await toggle.click();
    const menu = page.locator('#site-menu');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    // WebKit doesn't focus a tapped button, so there is no focus to return there.
    if (browserName === 'chromium') await expect(toggle).toBeFocused();
  });

  test('closes after a link is chosen and lands on the section', async ({ page }) => {
    await page.goto('/');
    const nav = await mainNav(page, true);
    await nav.getByRole('link', { name: 'Contact' }).click();
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test('works without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 }, hasTouch: true });
    const page = await context.newPage();
    await page.goto('/es/');
    await page.getByRole('button', { name: 'Menú' }).click();
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link')).toHaveCount(6);
    await context.close();
  });

  test('the header fits at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/es/');
    await expect(page.getByTestId('menu-toggle')).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId('lang-switch')).toBeInViewport({ ratio: 1 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.getByRole('link', { name: 'Julian Betancourt' }).first()).toBeAttached();
  });
});

test('keyboard order: skip link first, then brand, every nav link and the language switch', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard flow (desktop header)');
  await page.goto('/blog/');
  const order: string[] = [];
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => (document.activeElement as HTMLElement).innerText.trim()));
  }
  expect(order).toEqual(['Skip to content', 'Julian Betancourt', ...links.en, 'Español']);
  // The skip link actually moves focus past the header.
  await page.goto('/blog/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(true);
});
