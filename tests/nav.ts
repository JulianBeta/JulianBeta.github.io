import type { Page } from '@playwright/test';

/** The main navigation as a visitor reaches it: the header row on desktop, the Menu popover on small screens. */
export async function mainNav(page: Page, isMobile: boolean, name = 'Main') {
  if (isMobile) await page.getByTestId('menu-toggle').click();
  return page.getByRole('navigation', { name });
}
