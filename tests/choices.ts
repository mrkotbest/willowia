import { expect } from '@playwright/test';
import type { Page, Request } from '@playwright/test';

// Chooses in one of the menus at the top of a visitor's page, and closes it again.
export async function chooseInMenu(page: Page, menu: string, name: string): Promise<void> {
  await page.getByRole('button', { name: menu, exact: true }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('menuitemradio', { name, exact: true }).click();
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
}

// A choice shows before it is kept, and a page loaded in between would not know of it.
export async function untilSaved(page: Page, choose: () => Promise<void>): Promise<void> {
  const saved = page.waitForEvent('requestfinished', function isChoice(request: Request): boolean {
    return request.method() === 'POST';
  });

  await choose();
  await saved;
}

// Chooses in a list of the settings.
export async function chooseInList(page: Page, list: string, name: string): Promise<void> {
  await page.getByRole('combobox', { name: list, exact: true }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('option', { name, exact: true }).click();
  });
}
