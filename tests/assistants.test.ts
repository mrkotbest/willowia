import { expect, test } from '@playwright/test';
import { connectThroughLogin } from './assistant.ts';
import { findShowcase, listSections, openTree } from './books.ts';
import { inventAddress, signIn } from './sign-in.ts';

test.use({ locale: 'en-GB' });

test('an author lets an assistant in, and the book it adds shows on the site', async function run({ page, baseURL }): Promise<void> {
  const address: string = inventAddress();

  await signIn(page, address);

  const assistant = await connectThroughLogin(page, baseURL ?? '', address);

  expect((await assistant.callTool({ name: 'list_books' })).structuredContent).toEqual({ books: [] });
  await assistant.callTool({ name: 'add_book', arguments: { name: 'Winter Post' } });

  await page.goto('/books');
  await expect(findShowcase(page).getByRole('heading', { name: 'Winter Post' })).toBeVisible();
  await findShowcase(page).getByRole('link', { name: 'Open the book' }).click();
  await expect(listSections(await openTree(page))).toHaveText(['Characters', 'Plot', 'Terms', 'Notes']);
});
