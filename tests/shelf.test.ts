import { expect, test } from '@playwright/test';
import { connect } from '../src/database/database.ts';
import { addBook, chooseInActions, findShowcase, openShelf } from './books.ts';
import { untilSaved } from './choices.ts';
import { expectSoundScreen, LOW_WINDOWS } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
});

test('a book is taken from the shelf by a press, and entered from the showcase only', async function run({ page }): Promise<void> {
  const showcase = findShowcase(page);

  await addBook(page, 'The Glass Harbour');
  await addBook(page, 'Winter Post');
  await openShelf(page);
  await expect(showcase.getByRole('heading', { name: 'Winter Post' })).toBeVisible();
  await expect(showcase.getByText('Last changed')).toBeVisible();
  await expectSoundScreen(page);

  await untilSaved(page, function take(): Promise<void> {
    return page.getByRole('button', { name: 'Take “The Glass Harbour” from the shelf' }).click();
  });
  await expect(page).toHaveURL('/books');
  await expect(showcase.getByRole('heading', { name: 'The Glass Harbour' })).toBeVisible();
  await expect(showcase.getByRole('link', { name: 'Open “The Glass Harbour”' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Take “Winter Post” from the shelf' })).toBeVisible();

  await page.reload();
  await expect(showcase.getByRole('heading', { name: 'The Glass Harbour' })).toBeVisible();
  await showcase.getByRole('link', { name: 'Open the book' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

test('a book is taken and entered with the keyboard alone', async function run({ page }): Promise<void> {
  await addBook(page, 'The Glass Harbour');
  await addBook(page, 'Winter Post');
  await openShelf(page);

  await page.getByRole('button', { name: 'Take “The Glass Harbour” from the shelf' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Open “The Glass Harbour”' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/books\/[^/]+$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

test.describe('where things may move', function moving(): void {
  test.use({ reducedMotion: 'no-preference' });

  test('a book that travels from the shelf still takes the focus along', async function run({ page }): Promise<void> {
    await addBook(page, 'The Glass Harbour');
    await addBook(page, 'Winter Post');
    await openShelf(page);
    await page.getByRole('button', { name: 'Take “The Glass Harbour” from the shelf' }).click();
    await expect(findShowcase(page).getByRole('heading', { name: 'The Glass Harbour' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open “The Glass Harbour”' })).toBeFocused();
  });
});

test('a double click takes one book and not the one that slides under the pointer', async function run({ page }): Promise<void> {
  for (const name of ['The Glass Harbour', 'Winter Post', 'Night Tram']) {
    await addBook(page, name);
  }

  await openShelf(page);
  await page.getByRole('button', { name: 'Take “Winter Post” from the shelf' }).dblclick();

  await expect(findShowcase(page).getByRole('heading', { name: 'Winter Post' })).toBeVisible();
});

test('the name and the cover of a book are set over the shelf', async function run({ page }): Promise<void> {
  const settings = page.getByRole('dialog', { name: 'Name and cover' });
  const showcase = findShowcase(page);

  await addBook(page, 'The Glass Harbour');
  await addBook(page, 'Winter Post');
  await openShelf(page);
  await chooseInActions(page, 'The Glass Harbour', 'Name and cover');

  await expect(page).toHaveURL('/books?settings=book');
  await expect(settings.getByRole('radio', { name: 'Willow, green' })).toBeChecked();
  await expect(settings.getByText('Look', { exact: true })).toHaveCount(0);
  await untilSaved(page, function choose(): Promise<void> {
    return settings.getByRole('radio', { name: 'Lighthouse' }).click();
  });
  await expectSoundScreen(page);

  // What was typed is kept also when the window closes without a press of Enter.
  await settings.getByLabel('Name of the book').fill('The Harbour of Glass');
  await untilSaved(page, function close(): Promise<void> {
    return page.keyboard.press('Escape');
  });
  await expect(settings).toHaveCount(0);
  await expect(page).toHaveURL('/books');
  await expect(showcase.getByRole('heading', { name: 'The Harbour of Glass' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Actions: The Harbour of Glass' })).toBeFocused();

  await page.goto('/books?settings=book');
  await expect(settings.getByLabel('Name of the book')).toHaveValue('The Harbour of Glass');
  await expect(settings.getByRole('radio', { name: 'Lighthouse' })).toBeChecked();
});

test('a name from before there was a limit stays in its field until it is short enough', async function run({ page }): Promise<void> {
  const database = connect(process.env.DATABASE_URL ?? '');
  const field = page.getByLabel('Name of the book');

  await addBook(page, 'The Glass Harbour');
  await database.updateTable('books').set({ name: 'N'.repeat(150) }).where('id', '=', new URL(page.url()).pathname.slice('/books/'.length)).execute();
  await database.destroy();
  await page.goto('/books?settings=book');
  await expect(field).toHaveValue('N'.repeat(150));

  await field.press('End');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Notices' }).getByText('A name has at most 120 letters')).toBeVisible();
  await expect(field).toHaveValue('N'.repeat(149));
  await field.blur();
  await expect(field).toHaveValue('N'.repeat(150));

  await field.fill('Night Tram');
  await untilSaved(page, function confirm(): Promise<void> {
    return page.keyboard.press('Enter');
  });
  await page.reload();
  await expect(field).toHaveValue('Night Tram');
});

test('a new book takes the next drawing unless another one is chosen', async function run({ page }): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'New book' });

  await addBook(page, 'The Glass Harbour');
  await openShelf(page);
  await page.getByRole('button', { name: 'Book', exact: true }).click();
  await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
  await expect(dialog.getByRole('radio', { name: 'Willow, blue' })).toBeChecked();
  await expect(dialog.getByRole('button', { name: 'Create' })).toBeDisabled();
  await dialog.getByRole('radio', { name: 'Tram' }).click();
  await dialog.getByLabel('Name', { exact: true }).fill('N'.repeat(130));
  await expect(dialog.getByLabel('Name', { exact: true })).toHaveValue('N'.repeat(120));
  await dialog.getByLabel('Name', { exact: true }).fill('Night Tram');

  // A press outside never throws away what was typed.
  await page.mouse.click(5, 5);
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Name', { exact: true }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();

  await page.goto(`${new URL(page.url()).pathname}?settings=book`);
  await expect(page.getByRole('radio', { name: 'Tram' })).toBeChecked();
});

test('the longest name fits everywhere', async function run({ page }): Promise<void> {
  await addBook(page, 'Lighthouse'.repeat(12));
  await expectSoundScreen(page);
  await openShelf(page);
  await expectSoundScreen(page);
});

for (const viewport of LOW_WINDOWS) {
  test(`the dialog of a new book fits a window of ${viewport.width} by ${viewport.height}`, async function run({ page }): Promise<void> {
    const dialog = page.getByRole('dialog', { name: 'New book' });

    await page.setViewportSize(viewport);
    await page.getByRole('button', { name: 'Book', exact: true }).click();
    await dialog.getByLabel('Name', { exact: true }).fill('Winter Post');
    // Left where it pressed, the pointer may rest on a cover, whose name would then come up over the dialog.
    await dialog.getByRole('heading', { name: 'New book' }).hover();
    await expect(dialog.getByRole('heading', { name: 'New book' })).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('button', { name: 'Create' })).toBeInViewport({ ratio: 1 });
    await dialog.getByRole('radio', { name: 'Garden' }).scrollIntoViewIfNeeded();
    await expect(dialog.getByRole('radio', { name: 'Garden' })).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('button', { name: 'Create' })).toBeInViewport({ ratio: 1 });
    await expectSoundScreen(page);
  });
}
