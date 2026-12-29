import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { addBook, findRow, isPhone, listSections, openShelf, openTree } from './books.ts';
import { untilSaved } from './choices.ts';
import { holdBack } from './hold-back.ts';
import { expectSoundScreen, untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
});

test('the tree is made wider and narrower, goes back, and stays as it was left', async function run({ page }): Promise<void> {
  test.skip(isPhone(page), 'On a phone the tree has a width of its own.');

  const edge = page.getByRole('separator', { name: 'Width of the column' });

  await edge.focus();
  await untilSaved(page, function widen(): Promise<void> {
    return page.keyboard.press('ArrowRight');
  });
  await expect(edge).toHaveAttribute('aria-valuenow', '288');

  // Beyond its limits it goes no further.
  await pull(page, -400);
  await expect(edge).toHaveAttribute('aria-valuenow', '200');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Hide or show the list' })).toBeEnabled();
  await expect(edge).toHaveAttribute('aria-valuenow', '200');
  await pull(page, 100);
  await expect(edge).toHaveAttribute('aria-valuenow', '300');
  await untilSaved(page, function reset(): Promise<void> {
    return edge.dblclick();
  });
  await expect(edge).toHaveAttribute('aria-valuenow', '272');
});

test('the tree is hidden and shown, and the choice is remembered', async function run({ page }): Promise<void> {
  test.skip(isPhone(page), 'On a phone the tree is hidden until it is asked for.');

  const toggle = page.getByRole('button', { name: 'Hide or show the list' });
  const tree = page.getByRole('navigation', { name: 'Sections' });

  await untilSaved(page, function hide(): Promise<void> {
    return toggle.click();
  });
  await expect(tree).toHaveCount(0);
  await page.reload();
  await expect(toggle).toBeEnabled();
  await expect(tree).toHaveCount(0);
  await expectSoundScreen(page);
  await untilSaved(page, function show(): Promise<void> {
    return toggle.click();
  });
  await expect(tree).toBeVisible();
});

test('on a phone the tree opens over the page and goes when a section is chosen', async function run({ page }): Promise<void> {
  test.skip(!isPhone(page), 'A wider window has the tree beside the page.');

  const tree = page.getByRole('navigation', { name: 'Sections' });
  const toggle = page.getByRole('button', { name: 'Hide or show the list' });

  await expect(tree).toHaveCount(0);
  await openTree(page);
  await expectSoundScreen(page);
  await page.keyboard.press('Escape');
  await expect(tree).toHaveCount(0);
  await expect(toggle).toBeFocused();

  await openTree(page);
  await listSections(tree).getByText('Plot').click();
  await expect(tree).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: 'Plot' })).toBeVisible();
});

test('the name of the book leads to the other books and to the shelf', async function run({ page }): Promise<void> {
  await addBook(page, 'Winter Post');

  const tree = await openTree(page);
  const first = page.getByRole('menuitem', { name: 'The Glass Harbour' });
  const left: string = page.url();

  await tree.getByRole('button', { name: 'Winter Post' }).click();
  await expect(first).toBeVisible();
  await expectSoundScreen(page);
  await first.click();
  await expect(page).not.toHaveURL(left);

  const other = await openTree(page);

  await other.getByRole('button', { name: 'The Glass Harbour' }).click();
  await findRow(page, 'The Glass Harbour', 'All books').click();
  await expect(page).toHaveURL('/books');
  await expect(page.getByRole('heading', { level: 1, name: 'The Glass Harbour' })).toBeVisible();
});

test('a book that is still on its way has its place already', async function run({ page }): Promise<void> {
  await openShelf(page);
  await page.waitForLoadState('networkidle');

  const link = page.getByRole('link', { name: 'Open the book' });
  const place = page.getByRole('status', { name: 'Loading the books' });
  const address: string = await link.getAttribute('href') ?? '';
  let asked: number = 0;

  const letGo = await holdBack(page, function isBook(request): boolean {
    const held: boolean = new URL(request.url()).pathname === address;

    if (held)
      asked += 1;

    return held;
  });

  await link.click();
  await place.click();
  letGo();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(place).toHaveCount(0);
  expect(asked, 'A press while the book is on its way does not ask for it again').toBe(1);
});

async function pull(page: Page, by: number): Promise<void> {
  // An edge that is still on its way to a new width would be missed.
  await untilAtRest(page);

  const box = await page.getByRole('separator', { name: 'Width of the column' }).boundingBox();

  if (box === null)
    throw new Error('The tree has no edge here');

  await page.mouse.move(box.x + box.width / 2, 400);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + by, 400, { steps: 4 });
  await untilSaved(page, function letGo(): Promise<void> {
    return page.mouse.up();
  });
}
