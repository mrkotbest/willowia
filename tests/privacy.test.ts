import { expect, test } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('a visitor reads what is kept about them without signing in', async function run({ page }): Promise<void> {
    await page.goto('/');
    await page.getByRole('link', { name: 'Конфиденциальность' }).click();

    await expect(page).toHaveURL('/privacy');
    await expect(page.getByRole('heading', { level: 1, name: 'Конфиденциальность' })).toBeVisible();
    await expect(page.getByText('Google передаёт')).toBeVisible();
    await expect(page.getByText('Если вы подключите ассистента')).toBeVisible();
    await expectSoundScreen(page);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the way back from the privacy page leads to the start page', async function run({ page }): Promise<void> {
    await page.goto('/privacy');

    await expect(page.getByText('Google passes on')).toBeVisible();
    await expect(page.getByText('If you connect an assistant')).toBeVisible();
    await expectSoundScreen(page);
    await page.getByRole('link', { name: 'To the start page' }).click();

    await expect(page).toHaveURL('/');
  });
});
