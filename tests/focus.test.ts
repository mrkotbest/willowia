import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { addBook, openShelf } from './books.ts';
import { measureRing } from './ring.ts';
import { untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const COLOURS: string[] = ['willow', 'dusk', 'berry'];

const PANES: string[] = ['look', 'profile', 'book', 'sections'];

const REACHED: string = 'a, button, input:not([type="hidden"]), [role="combobox"]';

// Of the way around an element, how much has to stand out. Its round corners, more than half of the way
// around a small button, are blended with the ground where the line is one pixel wide.
const ENOUGH: number = 0.5;

test.use({
  locale: 'en-GB',
  // The line is one pixel wide, and WebKit blends more of it away at the corners, so there it is measured on a dense screen.
  deviceScaleFactor: async function choose({ browserName }, give): Promise<void> {
    await give(browserName === 'webkit' ? 2 : 1);
  },
});

test.skip(function isOtherWidth({ viewport }): boolean {
  return viewport?.width !== 1180;
}, 'The colours are the same at every width.');

for (const colour of COLOURS) {
  for (const address of ['/', '/privacy', '/refused']) {
    test(`the focus is seen at ${address} in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
      await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
      await page.goto(address);
      // The branches move on, so what lies around a button is the sky behind them.
      await page.addStyleTag({ content: 'canvas { visibility: hidden; }' });
      await expectSeenFocus(page, page.locator(REACHED));
    });
  }

  test(`the focus is seen in a book in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
    await signIn(page, inventAddress());
    await addBook(page, 'The Glass Harbour');
    // After a press of the mouse a browser does not show the focus, and a page loaded anew knows of none.
    await page.reload();
    await expectSeenFocus(page, page.locator(REACHED));
  });

  test(`the focus is seen on the shelf in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
    await signIn(page, inventAddress());
    await addBook(page, 'The Glass Harbour');
    await addBook(page, 'Winter Post');
    await openShelf(page);
    await expectSeenFocus(page, page.locator(REACHED));
  });

  for (const pane of PANES) {
    test(`the focus is seen in the settings, ${pane}, in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
      await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
      await signIn(page, inventAddress());
      await addBook(page, 'The Glass Harbour');
      await page.goto(`${new URL(page.url()).pathname}?settings=${pane}`);
      await expectSeenFocus(page, page.getByRole('dialog').locator(REACHED));
    });
  }

  test(`the focus is seen in menus and lists in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Theme' })).toBeEnabled();
    await page.getByRole('button', { name: 'Theme' }).focus();
    await page.keyboard.press('Enter');
    await expectSeenFocus(page, page.getByRole('menuitemradio'));

    await signIn(page, inventAddress());
    await page.goto('/books?settings=look');
    await page.getByRole('combobox', { name: 'Language' }).focus();
    await page.keyboard.press('Enter');
    await expectSeenFocus(page, page.getByRole('option'));
  });
}

async function expectSeenFocus(page: Page, elements: Locator): Promise<void> {
  const seen = elements.filter({ visible: true });
  const pale: string[] = [];

  await expect(seen).not.toHaveCount(0);
  await untilAtRest(page);

  for (const element of await seen.all()) {
    const share: number = await measureRing(page, element);

    if (share < ENOUGH)
      pale.push(`${share} of ${await element.ariaSnapshot()}`);
  }

  expect(pale).toEqual([]);
}
