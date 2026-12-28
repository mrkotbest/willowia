import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { chooseInList } from './choices.ts';
import { expectSoundScreen } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const ENGLISH: string[] = ['Characters', 'Plot', 'World', 'Terms', 'Notes'];
const RUSSIAN: string[] = ['Персонажи', 'Сюжет', 'Мир', 'Термины', 'Заметки'];

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('an invited author signs in, adds a book, signs out and finds it again', async function run({ page }): Promise<void> {
    const address: string = inventAddress();

    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByLabel('Email').fill(address);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('No books yet.')).toBeVisible();

    await add(page, 'The Glass Harbour');
    await expectSoundScreen(page);

    await page.goto('/?settings=profile');
    await expect(page.getByText(address)).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText('The Glass Harbour')).toHaveCount(0);

    await signIn(page, address);
    await page.getByRole('link', { name: 'The Glass Harbour' }).click();
    await expect(page.getByRole('heading', { name: 'The Glass Harbour' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('listitem')).toHaveText(ENGLISH);
    await expectSoundScreen(page);
  });

  test('a book is added and opened with the keyboard alone', async function run({ page }): Promise<void> {
    await signIn(page, inventAddress());
    await page.getByLabel('Name of a new book').focus();
    await page.keyboard.type('Winter Post');
    await page.keyboard.press('Enter');

    const book = page.getByRole('link', { name: 'Winter Post' });

    await expect(book).toBeVisible();
    await book.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Winter Post' })).toBeVisible();
  });

  test('a double click adds one book', async function run({ page }): Promise<void> {
    await signIn(page, inventAddress());
    await expect(page.getByRole('button', { name: 'Settings' })).toBeEnabled();
    await page.getByLabel('Name of a new book').fill('Winter Post');
    await page.getByRole('button', { name: 'Add' }).dblclick();
    await expect(page.getByRole('link', { name: 'Winter Post' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('main').getByRole('listitem')).toHaveText(['Winter Post']);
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
    await add(page, 'The Glass Harbour');
    await page.getByRole('link', { name: 'The Glass Harbour' }).click();
    await expect(page.getByRole('heading', { name: 'The Glass Harbour' })).toBeVisible();

    const foreign: string = new URL(page.url()).pathname;
    // Without its cookies the browser is another one.
    await context.clearCookies();
    await signIn(page, inventAddress());
    await expect(page.getByText('No books yet.')).toBeVisible();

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
    await expect(page.getByText('No books yet.')).toBeVisible();
  });

  test('a chosen language follows the author into another browser and leaves with them', async function run({ page, context }): Promise<void> {
    const address: string = inventAddress();

    await signIn(page, address);
    await page.goto('/?settings=look');
    await chooseInList(page, 'Language', 'Русский');
    await expect(page.getByRole('dialog', { name: 'Вид' })).toBeVisible();

    // Without its cookies the browser is another one.
    await context.clearCookies();
    await signIn(page, address);
    await expect(page.getByRole('heading', { name: 'Мои книги' })).toBeVisible();

    await page.goto('/?settings=profile');
    await page.getByRole('button', { name: 'Выйти' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });
});

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('a new book has its sections in Russian', async function run({ page }): Promise<void> {
    await signIn(page, inventAddress());
    await page.getByLabel('Название новой книги').fill('Стеклянная гавань');
    await page.getByRole('button', { name: 'Добавить' }).click();
    await page.getByRole('link', { name: 'Стеклянная гавань' }).click();

    await expect(page.getByRole('main').getByRole('listitem')).toHaveText(RUSSIAN);
  });
});

test('nobody reads a book without signing in', async function run({ page }): Promise<void> {
  await page.goto(`/books/${randomUUID()}`);

  await expect(page).toHaveURL('/');
});

async function add(page: Page, name: string): Promise<void> {
  await page.getByLabel('Name of a new book').fill(name);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('link', { name })).toBeVisible();
}
