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
    await expect(page.getByText('шрифт и размер текстов, последнюю открытую книгу, ширину списка разделов и скрыт ли он')).toBeVisible();
    await expectSoundScreen(page);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the name of the site leads from the privacy page to the start page', async function run({ page }): Promise<void> {
    await page.goto('/privacy');

    await expect(page.getByText('Google passes on')).toBeVisible();
    await expect(page.getByText('If you connect an assistant')).toBeVisible();
    await expect(page.getByText('the book you were in last, the width of the list of sections and whether it is hidden')).toBeVisible();
    await expectSoundScreen(page);
    await page.getByRole('link', { name: 'Willowia', exact: true }).click();

    await expect(page).toHaveURL('/');
  });
});
