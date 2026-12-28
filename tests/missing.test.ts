import { expect, test } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

test.use({ locale: 'en-GB' });

test('an address that leads nowhere says so and leads back', async function run({ page }): Promise<void> {
  const response = await page.goto('/nothing');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'There is nothing here' })).toBeVisible();
  await expectSoundScreen(page);

  // The shelf sends whoever is not signed in to the first page.
  await expect(page.getByRole('link', { name: 'To the books' })).toHaveAttribute('href', '/books');
  await page.getByRole('link', { name: 'To the books' }).click();
  await expect(page).toHaveURL('/');
});
