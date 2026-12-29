import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { log } from '../src/log.ts';

// Adds a book as an author does, and ends inside it.
export async function addBook(page: Page, name: string): Promise<void> {
  await openShelf(page);
  await page.getByRole('button', { name: 'Book', exact: true }).click();
  await page.getByRole('dialog').getByLabel('Name', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await untilRemembered(page);
}

// Which book one was in last is kept a moment after it was entered, and a page loaded in between would not know of it.
export async function untilRemembered(page: Page): Promise<void> {
  const [, book] = /\/books\/([^/?]+)/.exec(page.url()) ?? [];

  await expect.poll(async function read(): Promise<string | undefined> {
    const cookies = await page.context().cookies();

    return cookies.find(function isBook(cookie): boolean {
      return cookie.name === 'book';
    })?.value;
  }).toBe(book);
}

export async function openShelf(page: Page): Promise<void> {
  if (new URL(page.url()).pathname !== '/books')
    await enterAddress(page, '/books');

  await expect(page.getByRole('button', { name: 'Book', exact: true })).toBeEnabled();
}

// WebKit breaks off what a page is reading when another address is entered. Next.js then loads the old page anew in the place
// of the new one, and the address is entered once more, as an author would.
export async function enterAddress(page: Page, address: string): Promise<void> {
  try {
    await page.goto(address);
  } catch (error) {
    if (!String(error).includes('is interrupted by another navigation'))
      throw error;

    log.info(`The address is entered once more: ${String(error)}`);
    await page.goto(address);
  }
}

export function findShowcase(page: Page): Locator {
  return page.getByRole('region', { name: 'The chosen book' });
}

export function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 768;
}

// The tree of the open book. On a phone it opens over the page first.
export async function openTree(page: Page): Promise<Locator> {
  const tree = page.getByRole('navigation', { name: 'Sections' });

  // A tree that was closed a moment ago is still seen while it slides away.
  await expect(page.locator('[data-closed] nav')).toHaveCount(0);

  if (isPhone(page) && !await tree.isVisible())
    await page.getByRole('button', { name: 'Hide or show the list' }).click();

  await expect(tree.getByRole('button', { name: 'New section' })).toBeEnabled();

  return tree;
}

export function listSections(tree: Locator): Locator {
  return tree.getByRole('list', { name: 'Sections' }).getByRole('link');
}

// Opens the menu of the three dots beside a name and presses one of its rows.
export async function chooseInActions(page: Page, name: string, row: string): Promise<void> {
  await page.getByRole('button', { name: `Actions: ${name}`, exact: true }).click();
  await findRow(page, `Actions: ${name}`, row).click();
}

// A row of the menu with this name. The one that was open before is still seen while it fades, and can have the same rows.
export function findRow(page: Page, menu: string, row: string): Locator {
  return page.getByRole('menu', { name: menu, exact: true }).getByRole('menuitem', { name: row });
}
