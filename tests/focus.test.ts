import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { measureRing } from './ring.ts';
import { untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const COLOURS: string[] = ['willow', 'dusk', 'berry'];

const REACHED: string = 'a, button, input:not([type="hidden"]), [role="combobox"]';

// Of the way around an element, how much has to stand out. Its round corners, more than half of the way
// around a small button, are blended with the ground where the line is one pixel wide.
const ENOUGH: number = 0.5;

test.use({ locale: 'en-GB' });

test.skip(function isOtherWidth({ viewport }): boolean {
  return viewport?.width !== 1180;
}, 'The colours are the same at every width.');

for (const colour of COLOURS) {
  test(`the focus is seen wherever a visitor goes in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);

    for (const address of ['/', '/privacy', '/refused']) {
      await page.goto(address);
      // The branches move on, so what lies around a button is the sky behind them.
      await page.addStyleTag({ content: 'canvas { visibility: hidden; }' });
      await expectSeenFocus(page, page.locator(REACHED));
    }
  });

  test(`the focus is seen wherever an author goes in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
    await signIn(page, inventAddress());
    await expectSeenFocus(page, page.locator(REACHED));
    await page.goto('/?settings=look');
    await expectSeenFocus(page, page.getByRole('dialog').locator(REACHED));
    await page.goto('/?settings=profile');
    await expectSeenFocus(page, page.getByRole('dialog').locator(REACHED));
  });

  test(`the focus is seen in menus and lists in ${colour}`, async function run({ page, context, baseURL }): Promise<void> {
    await context.addCookies([{ name: 'colour', value: colour, url: baseURL ?? '' }]);
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Theme' })).toBeEnabled();
    await page.getByRole('button', { name: 'Theme' }).focus();
    await page.keyboard.press('Enter');
    await expectSeenFocus(page, page.getByRole('menuitemradio'));

    await signIn(page, inventAddress());
    await page.goto('/?settings=look');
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
