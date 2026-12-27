import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

const LIGHT: string = 'rgb(250, 251, 247)';
const DARK: string = 'rgb(19, 25, 19)';

const PREFERENCES = [
  { accepted: 'de', language: 'en' },
  { accepted: 'ru,en', language: 'ru' },
  { accepted: 'de,ru;q=0.8,en;q=0.5', language: 'ru' },
  { accepted: 'ru;q=0.5,en;q=0.6', language: 'en' },
  { accepted: 'en;q=0,ru-RU;q=0.1', language: 'ru' },
];

for (const { accepted, language } of PREFERENCES) {
  test(`a browser that asks for ${accepted} gets ${language}`, async function run({ request }): Promise<void> {
    const response = await request.get('/', { headers: { 'Accept-Language': accepted } });

    expect(await response.text()).toContain(`<html lang="${language}"`);
  });
}

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('English can be chosen, is remembered, and can be given back to the browser', async function run({ page }): Promise<void> {
    await page.goto('/');
    await expectShown(page.getByLabel('Язык'), 'Как в браузере');

    await page.getByLabel('Язык').selectOption('English');
    await expectShown(page.getByLabel('Language'), 'English');

    await page.reload();
    await expectShown(page.getByLabel('Language'), 'English');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.getByLabel('Language').selectOption('As in the browser');
    await expectShown(page.getByLabel('Язык'), 'Как в браузере');
  });

  test('language and theme are chosen with the keyboard alone', async function run({ page }): Promise<void> {
    await page.goto('/');
    await expect(page.getByLabel('Язык')).toBeEnabled();

    // Safari passes over links unless its owner asks otherwise, so the way starts at the link.
    await page.getByRole('link', { name: 'Конфиденциальность' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Язык')).toBeFocused();
    await page.keyboard.press('E');
    await expectShown(page.getByLabel('Language'), 'English');
    await expect(page.getByLabel('Language')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Theme')).toBeFocused();
    await page.keyboard.press('D');
    await expectShown(page.getByLabel('Theme'), 'Dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expectBackground(page, DARK);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the theme follows the system, can be changed, is remembered and given back', async function run({ page, colorScheme }): Promise<void> {
    const own: string = colorScheme === 'dark' ? DARK : LIGHT;
    const other: string = colorScheme === 'dark' ? LIGHT : DARK;
    const name: string = colorScheme === 'dark' ? 'Light' : 'Dark';
    const theme = page.getByLabel('Theme');

    await page.goto('/');
    await expectShown(theme, 'As in the system');
    await expectBackground(page, own);

    await theme.selectOption(name);
    await expectBackground(page, other);

    await page.reload();
    await expectShown(theme, name);
    await expectBackground(page, other);
    await expectSoundScreen(page);

    await theme.selectOption('As in the system');
    await expectShown(theme, 'As in the system');
    await expectBackground(page, own);
  });
});

async function expectShown(list: Locator, name: string): Promise<void> {
  await expect(list.locator('option:checked')).toHaveText(name);
}

async function expectBackground(page: Page, colour: string): Promise<void> {
  await expect(page.locator('body')).toHaveCSS('background-color', colour);
}
