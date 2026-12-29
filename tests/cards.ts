import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// Adds a card to the open section as an author does, and ends on its page, still writing.
export async function addCard(page: Page, name: string): Promise<void> {
  // An empty section offers it twice: in the header and in the middle of the page.
  await page.getByRole('button', { name: 'Card', exact: true }).first().click();
  await expect(findName(page)).toBeFocused();
  await page.keyboard.type(name);
  await untilKept(page);
}

// Adds one and goes back to its section, so that a list can be filled.
export async function addCards(page: Page, section: string, names: string[]): Promise<void> {
  for (const name of names) {
    await addCard(page, name);
    await clickCrumb(page, section);
    await expect(page.getByRole('heading', { level: 1, name: section })).toBeVisible();
    await expect(findCard(page, section, name)).toBeVisible();
  }
}

// Goes back to the section of the open card by the way that leads there from the header.
export async function clickCrumb(page: Page, section: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Where you are' }).getByRole('link', { name: section }).click();
}

export function findName(page: Page): Locator {
  return page.getByRole('main').getByRole('textbox', { name: 'Name', exact: true });
}

// The field in which a text is written, by its heading.
export function findText(page: Page, heading: string): Locator {
  return page.getByRole('textbox', { name: heading, exact: true });
}

export function findCard(page: Page, section: string, name: string): Locator {
  return page.getByRole('main').getByRole('list', { name: section }).getByRole('link', { name });
}

export async function startWriting(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(findName(page)).toBeVisible();
}

export async function stopWriting(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
}

// The page says so once the server has everything on it.
export async function untilKept(page: Page): Promise<void> {
  await expect(page.getByRole('main').getByText('Saved', { exact: true }).first()).toBeAttached();
}

export function findSummary(page: Page): Locator {
  return page.getByRole('main').getByRole('textbox', { name: 'Who or what it is', exact: true });
}

export function findHeadings(page: Page): Locator {
  return page.getByRole('main').getByRole('textbox', { name: 'Heading', exact: true });
}

// The headings of the texts of the written card, in the order they stand in.
export async function expectHeadings(page: Page, headings: string[]): Promise<void> {
  await expect.poll(function read(): Promise<string[]> {
    return findHeadings(page).evaluateAll(function values(fields: HTMLInputElement[]): string[] {
      return fields.map(function value(field: HTMLInputElement): string {
        return field.value;
      });
    });
  }).toEqual(headings);
}

// One text of a card that is read, with its heading.
export function findRead(page: Page, heading: string): Locator {
  return page.getByRole('main').locator('section').filter({ has: page.getByRole('heading', { level: 2, name: heading, exact: true }) });
}

// The cards of the open section as the page of the section shows them, in their order.
export function listCards(page: Page, section: string): Locator {
  return page.getByRole('main').getByRole('list', { name: section }).getByRole('link');
}

// The words of a search that found nothing, as they are shown and as a screen reader is told them.
export function findNothing(scope: Page | Locator, query: string): { shown: Locator; spoken: Locator } {
  const words: string = `Nothing found for “${query}”`;

  return {
    shown: scope.locator('p:not([aria-live])', { hasText: words }),
    spoken: scope.locator('p[aria-live="polite"]', { hasText: words }),
  };
}

// A button of the tools that stand under a text while it has the focus.
export function findTool(page: Page, name: string): Locator {
  return page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name, exact: true });
}

// The summary of a card that is read, which its list stands beside repeats in a line of its own.
export function findReadSummary(page: Page, words: string): Locator {
  return page.getByRole('main').locator('p').filter({ hasText: words });
}
