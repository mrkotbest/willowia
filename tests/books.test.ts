import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { addBook, findShowcase, isPhone, listSections, openTree } from './books.ts';
import { chooseInList } from './choices.ts';
import { expectSoundScreen } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const ENGLISH: string[] = ['Characters', 'Plot', 'Terms', 'Notes'];
const RUSSIAN: string[] = ['Персонажи', 'Сюжет', 'Термины', 'Заметки'];

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('an invited author signs in, adds a book, signs out and finds it again', async function run({ page }): Promise<void> {
    const address: string = inventAddress();

    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByLabel('Email').fill(address);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'No books yet' })).toBeVisible();
    await expectSoundScreen(page);

    await addBook(page, 'The Glass Harbour');
    await expect(listSections(await openTree(page))).toHaveText(ENGLISH);
    await expectSoundScreen(page);

    await page.goto('/books?settings=profile');
    await expect(page.getByText(address)).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText('The Glass Harbour')).toHaveCount(0);

    await signIn(page, address);
    await findShowcase(page).getByRole('link', { name: 'Open the book' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
    await expect(listSections(await openTree(page))).toHaveText(ENGLISH);
  });

  test('an author who is signed in finds the shelf at the address of the first page', async function run({ page }): Promise<void> {
    await signIn(page, inventAddress());
    await page.goto('/');

    await expect(page).toHaveURL('/books');
  });

  test('an address without an invitation is refused and told why', async function run({ page }): Promise<void> {
    await page.goto('/sign-in');
    await page.getByLabel('Email').fill('stranger@example.test');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL('/refused');
    await expect(page.getByRole('heading', { name: 'This account has no invitation' })).toBeVisible();
    await expect(page.getByText('Willowia opens by invitation.')).toBeVisible();
    await expectSoundScreen(page);

    await page.getByRole('link', { name: 'Another account' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test("another author's book looks exactly like one that does not exist", async function run({ page, context }): Promise<void> {
    await signIn(page, inventAddress());
    await addBook(page, 'The Glass Harbour');

    const foreign: string = new URL(page.url()).pathname;
    // Without its cookies the browser is another one.
    await context.clearCookies();
    await signIn(page, inventAddress());
    await expect(page.getByRole('heading', { name: 'No books yet' })).toBeVisible();

    const screens: string[] = [];

    for (const address of [foreign, `/books/${randomUUID()}`]) {
      const response = await page.goto(address);

      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'There is nothing here' })).toBeVisible();
      screens.push(await page.getByRole('main').innerHTML());
    }

    expect(screens[0]).toBe(screens[1]);
    await expectSoundScreen(page);
    await page.getByRole('link', { name: 'To the books' }).click();
    await expect(page.getByRole('heading', { name: 'No books yet' })).toBeVisible();
  });

  test('a chosen language follows the author into another browser and leaves with them', async function run({ page, context }): Promise<void> {
    const address: string = inventAddress();

    await signIn(page, address);
    await page.goto('/books?settings=look');
    await chooseInList(page, 'Language', 'Русский');
    await expect(page.getByRole('dialog', { name: 'Вид' })).toBeVisible();

    // Without its cookies the browser is another one.
    await context.clearCookies();
    await signIn(page, address);
    await expect(page.getByRole('heading', { name: 'Книг пока нет' })).toBeVisible();

    await page.goto('/books?settings=profile');
    await page.getByRole('button', { name: 'Выйти' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });
});

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('a new book has its sections in Russian', async function run({ page }): Promise<void> {
    await signIn(page, inventAddress());
    await page.getByRole('button', { name: 'Книга', exact: true }).click();
    await page.getByLabel('Название', { exact: true }).fill('Стеклянная гавань');
    await page.getByRole('button', { name: 'Создать' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Персонажи' })).toBeVisible();

    if (isPhone(page))
      await page.getByRole('button', { name: 'Скрыть или показать список' }).click();

    await expect(page.getByRole('list', { name: 'Разделы' }).getByRole('link')).toHaveText(RUSSIAN);
  });
});

test('nobody reads a book without signing in', async function run({ page }): Promise<void> {
  for (const address of ['/books', `/books/${randomUUID()}`]) {
    await page.goto(address);
    await expect(page).toHaveURL('/');
  }
});
