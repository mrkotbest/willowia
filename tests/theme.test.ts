import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { chooseInMenu } from './choices.ts';
import { expectSoundScreen } from './screen.ts';

const LIGHT: string = 'rgb(255, 255, 255)';
const DARK: string = 'rgb(20, 24, 38)';

test.use({ locale: 'en-GB' });

test.describe('on a first visit', function first(): void {
  test.use({ storageState: { cookies: [], origins: [] }, colorScheme: 'light' });

  test('the page is dark although the system is light', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expectBackground(page, DARK);
  });
});

test('a chosen theme acts at once, is remembered and is sent with the page', async function run({ page, colorScheme }): Promise<void> {
  const own: string = colorScheme === 'dark' ? DARK : LIGHT;
  const other: string = colorScheme === 'dark' ? LIGHT : DARK;

  await page.goto('/');
  await expectBackground(page, own);

  await chooseInMenu(page, 'Theme', colorScheme === 'dark' ? 'Light' : 'Dark');
  await expectBackground(page, other);

  await page.reload();
  await expectBackground(page, other);
  await expectSoundScreen(page);
});

test('"As in the system" follows the system while the page is open', async function run({ page }): Promise<void> {
  await page.goto('/');
  await chooseInMenu(page, 'Theme', 'As in the system');

  for (const [colorScheme, colour] of [['light', LIGHT], ['dark', DARK], ['light', LIGHT]] as const) {
    await page.emulateMedia({ colorScheme });
    await expectBackground(page, colour);
  }

  await page.reload();
  await expectBackground(page, LIGHT);
});

async function expectBackground(page: Page, colour: string): Promise<void> {
  await expect(page.locator('body')).toHaveCSS('background-color', colour);
}
