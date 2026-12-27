import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

const ENGLISH: string = 'A place for everything around your novel.';
const RUSSIAN: string = 'Место для всего, что окружает ваш роман.';
const LIGHT: string = 'rgb(250, 251, 247)';
const DARK: string = 'rgb(19, 25, 19)';

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('the start page is in Russian', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByText(RUSSIAN)).toBeVisible();
    await expect(page.getByText(ENGLISH)).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expectSoundScreen(page);
  });

  test('English can be chosen, is remembered, and can be given back to the browser', async function run({ page }): Promise<void> {
    await page.goto('/');
    await page.getByLabel('Язык').selectOption('English');
    await expect(page.getByText(ENGLISH)).toBeVisible();

    await page.reload();
    await expect(page.getByText(ENGLISH)).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.getByLabel('Language').selectOption('As in the browser');
    await expect(page.getByText(RUSSIAN)).toBeVisible();
  });

  test('language and theme are chosen with the keyboard alone', async function run({ page }): Promise<void> {
    await page.goto('/');
    await expect(page.getByLabel('Язык')).toBeEnabled();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Язык')).toBeFocused();
    await page.keyboard.press('E');
    await expect(page.getByText(ENGLISH)).toBeVisible();
    await expect(page.getByLabel('Language')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Theme')).toBeFocused();
    await page.keyboard.press('D');
    await expectBackground(page, DARK);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the start page is in English', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByText(ENGLISH)).toBeVisible();
    await expect(page.getByText(RUSSIAN)).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expectSoundScreen(page);
  });

  test('the theme follows the system, can be changed, is remembered and given back', async function run({ page, colorScheme }): Promise<void> {
    const own: string = colorScheme === 'dark' ? DARK : LIGHT;
    const other: string = colorScheme === 'dark' ? LIGHT : DARK;

    await page.goto('/');
    await expectBackground(page, own);

    await page.getByLabel('Theme').selectOption(colorScheme === 'dark' ? 'Light' : 'Dark');
    await expectBackground(page, other);

    await page.reload();
    await expectBackground(page, other);
    await expectSoundScreen(page);

    await page.getByLabel('Theme').selectOption('As in the system');
    await expectBackground(page, own);
  });
});

test('a browser with neither language gets English', async function run({ browser, baseURL }): Promise<void> {
  const page = await browser.newPage({ baseURL, locale: 'de-DE' });

  await page.goto('/');
  await expect(page.getByText(ENGLISH)).toBeVisible();
  await page.close();
});

test('the font comes from our own address and has Cyrillic letters', async function run({ page, baseURL }): Promise<void> {
  const addresses: string[] = [];

  page.on('request', function note(request): void {
    addresses.push(request.url());
  });
  await page.goto('/');

  const loaded: number = await page.evaluate(async function load(): Promise<number> {
    const family: string = getComputedStyle(document.body).fontFamily.split(',')[0] ?? '';
    const faces = await document.fonts.load(`16px ${family}`, 'Ж');

    return family.includes('Literata') ? faces.length : 0;
  });

  expect(loaded).toBeGreaterThan(0);
  expect(addresses.some(function isFont(address: string): boolean {
    return address.endsWith('.woff2');
  })).toBe(true);
  expect(addresses.filter(function isForeign(address: string): boolean {
    return !address.startsWith(baseURL ?? '');
  })).toEqual([]);
});

async function expectBackground(page: Page, colour: string): Promise<void> {
  await expect(page.locator('body')).toHaveCSS('background-color', colour);
}
