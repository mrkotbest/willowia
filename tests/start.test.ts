import { expect, test } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

const ENGLISH: string = 'A place for everything around your novel.';
const RUSSIAN: string = 'Место для всего, что окружает ваш роман.';

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('the start page is in Russian', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByText(RUSSIAN)).toBeVisible();
    await expect(page.getByText(ENGLISH)).toHaveCount(0);
    await expect(page.getByText('Вход только по приглашению')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expectSoundScreen(page);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the start page is in English', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByText(ENGLISH)).toBeVisible();
    await expect(page.getByText(RUSSIAN)).toHaveCount(0);
    await expect(page.getByText('By invitation only')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expectSoundScreen(page);
  });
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
