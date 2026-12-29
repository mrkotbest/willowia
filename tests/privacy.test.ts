import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

const CONTACT: string = 'mailto:mrkotbest@gmail.com';

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('a visitor reads the privacy policy without signing in', async function run({ page }): Promise<void> {
    await page.goto('/');
    await page.getByRole('link', { name: 'Конфиденциальность' }).click();

    await expect(page).toHaveURL('/privacy');
    await expect(page.getByRole('heading', { level: 1, name: 'Политика конфиденциальности' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      '1. Контролёр',
      '2. Обрабатываемые данные',
      '3. Цели и правовые основания',
      '4. Данные Google',
      '5. Получатели',
      '6. Передача в США',
      '7. Сроки хранения',
      '8. Файлы cookie',
      '9. Права пользователя',
      '10. Право на возражение',
      '11. Изменения',
    ]);
    await expect(page.getByRole('link', { name: 'mrkotbest@gmail.com' })).toHaveAttribute('href', CONTACT);
    await expect(page.getByRole('listitem').filter({ hasText: 'настройки, 400 дней' })).toContainText('ширина списка карточек, последняя открытая книга');
    await expect(page.getByText('Аналитические и рекламные cookie не используются.')).toBeVisible();
    await expectLinks(page);
    await expectSoundScreen(page);
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the policy has the same parts and links in English, and the name of the site leads to the start page', async function run({ page }): Promise<void> {
    await page.goto('/privacy');

    await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      '1. Controller',
      '2. Data processed',
      '3. Purposes and legal bases',
      '4. Google user data',
      '5. Recipients',
      '6. Transfer to the USA',
      '7. Retention periods',
      '8. Cookies',
      '9. Rights of the user',
      '10. Right to object',
      '11. Changes',
    ]);
    await expect(page.getByRole('link', { name: 'mrkotbest@gmail.com' })).toHaveAttribute('href', CONTACT);
    await expect(page.getByRole('listitem').filter({ hasText: 'settings, 400 days' })).toContainText('width of the list of cards, the book last opened');
    await expect(page.getByText('No analytics or advertising cookies are used.')).toBeVisible();
    await expectLinks(page);
    await expectSoundScreen(page);
    await page.getByRole('link', { name: 'Willowia', exact: true }).click();

    await expect(page).toHaveURL('/');
  });
});

// The documents the policy refers to, in the order it names them.
async function expectLinks(page: Page): Promise<void> {
  const addresses = page.getByRole('main').getByRole('link');

  await expect(addresses).toHaveCount(4);
  expect(await addresses.evaluateAll(function read(links: Element[]): (string | null)[] {
    return links.map(function take(link: Element): string | null {
      return link.getAttribute('href');
    });
  })).toEqual([
    CONTACT,
    'https://developers.google.com/terms/api-services-user-data-policy',
    'https://workos.com/legal/data-processing-addendum',
    'https://vercel.com/legal/privacy-notice',
  ]);
}
