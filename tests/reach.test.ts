import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { addBook, chooseInActions, openShelf, openTree } from './books.ts';
import { addCard, clickCrumb, stopWriting } from './cards.ts';
import { untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

// What a finger needs, in pixels.
const LEAST: number = 40;

const PRESSED: string = 'a, button, input:not([type="hidden"]), [role="combobox"], [role="menuitem"], [role="menuitemradio"], [role="option"]';

test.use({ locale: 'en-GB' });

test.skip(function hasNoTouch({ hasTouch }): boolean {
  return !hasTouch;
}, 'Only a finger needs more room.');

test('a finger finds everything a visitor presses', async function run({ page }): Promise<void> {
  for (const address of ['/', '/privacy', '/refused', '/nothing']) {
    await page.goto(address);
    await expectReach(page, page.locator('body'));
  }

  await page.getByRole('button', { name: 'Theme' }).tap();
  await expectReach(page, page.getByRole('menu'));
});

test('a finger finds everything an author presses', async function run({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
  await expectReach(page, page.getByRole('main'));

  // A card as it is written, as it is read, and its section with a card in it.
  await addCard(page, 'Anna');
  await expectReach(page, page.getByRole('main'));
  await stopWriting(page);
  await expectReach(page, page.getByRole('main'));
  await clickCrumb(page, 'Characters');
  await expect(page.getByRole('main').getByRole('list', { name: 'Characters' }).getByRole('link', { name: 'Anna' })).toBeVisible();
  await expectReach(page, page.getByRole('main'));

  const tree = await openTree(page);

  await expectReach(page, tree);
  await chooseInActions(page, 'Characters', 'Section settings');
  await expectReach(page, page.getByRole('dialog', { name: 'Characters' }));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await openTree(page);
  await tree.getByRole('button', { name: 'Actions: Plot' }).tap();
  await expectReach(page, page.getByRole('menu'));

  await addBook(page, 'Winter Post');
  await openShelf(page);
  await expectReach(page, page.locator('body'));
  await page.getByRole('button', { name: 'Book', exact: true }).tap();
  // Without a name the main button cannot be pressed yet.
  await page.getByRole('dialog').getByLabel('Name', { exact: true }).fill('Night Tram');
  await expectReach(page, page.getByRole('dialog'));

  await page.goto('/books?settings=profile');
  await expectReach(page, page.getByRole('dialog'));

  await page.goto('/books?settings=look');
  await expectReach(page, page.getByRole('dialog'));
  await page.getByRole('combobox', { name: 'Typeface of texts' }).tap();
  await expectReach(page, page.getByRole('listbox'));
});

// Feels above and below the middle of everything that can be pressed, and lists what is lower than it should be.
async function expectReach(page: Page, place: Locator): Promise<void> {
  await expect(place).toBeVisible();
  await untilAtRest(page);

  const pressed = place.locator(PRESSED).filter({ visible: true });

  expect(await pressed.count()).toBeGreaterThan(0);

  const short: string[] = await pressed.evaluateAll(function feel(elements: Element[], least: number): string[] {
    return elements.filter(function isShort(element: Element): boolean {
      // A point is pressed by its name too, and a slider anywhere along its way.
      const area: Element = element.closest('label') ?? (element.matches('[type="range"]') ? element.closest('[role="group"]') : null) ?? element;

      area.scrollIntoView({ block: 'center' });

      const { x, y, width, height } = area.getBoundingClientRect();

      return [-1, 0, 1].some(function isMissed(side: number): boolean {
        return !area.contains(document.elementFromPoint(x + width / 2, y + height / 2 + side * (least / 2 - 1)));
      });
    }).map(function show({ outerHTML }: Element): string {
      return outerHTML;
    });
  }, LEAST);

  expect(short).toEqual([]);
}
