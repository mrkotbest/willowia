import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { addBook, chooseInActions, isPhone, listSections, openTree } from './books.ts';
import { chooseInList, isChange, untilSaved } from './choices.ts';
import { holdBack } from './hold-back.ts';
import { expectSoundScreen, untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
});

test('a section is added by typing its name, and an empty name closes the field quietly', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const sections = listSections(tree);
  const plus = tree.getByRole('button', { name: 'New section' });
  const field = tree.getByRole('textbox', { name: 'New section' });

  await plus.click();
  await expect(field).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(field).toHaveCount(0);
  await expect(plus).toBeFocused();

  await page.keyboard.press('Enter');
  await field.fill('Families');
  await page.keyboard.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(sections).toHaveCount(4);

  await plus.click();
  await field.fill('Families');
  await untilSaved(page, function leave(): Promise<void> {
    return field.press('Enter');
  });
  await expect(sections).toHaveText(['Characters', 'Plot', 'Terms', 'Notes', 'Families']);
  await expectSoundScreen(page);

  await sections.getByText('Families').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Families' })).toBeVisible();
  await expect(page).toHaveURL(/\/sections\//);
});

test('sections that are added faster than they are kept show once each', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const rows = tree.getByRole('list', { name: 'Sections' }).getByRole('listitem');
  const letGo = await holdBack(page, isChange);

  await addSection(tree, 'Families');
  await addSection(tree, 'Places');
  await expect(rows).toHaveText(['Characters', 'Plot', 'Terms', 'Notes', 'Families', 'Places']);

  // Once it is kept, a new section can be opened.
  letGo();
  await expect(listSections(tree)).toHaveCount(6);
  await expect(rows).toHaveText(['Characters', 'Plot', 'Terms', 'Notes', 'Families', 'Places']);
  await page.reload();
  await expect(listSections(await openTree(page))).toHaveText(['Characters', 'Plot', 'Terms', 'Notes', 'Families', 'Places']);
});

test('a change that could not be kept goes alone, and the one after it stays', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const rows = tree.getByRole('list', { name: 'Sections' }).getByRole('listitem');
  const { promise: made, resolve: letGo } = Promise.withResolvers<void>();
  let sent: number = 0;

  await page.route('**/*', async function failFirst(route): Promise<void> {
    if (!isChange(route.request()))
      return route.continue();

    await made;
    sent += 1;

    return sent === 1 ? route.abort() : route.continue();
  });

  await addSection(tree, 'Families');
  await addSection(tree, 'Places');
  await expect(rows).toHaveCount(6);

  letGo();
  await expect(page.getByRole('region', { name: 'Notices' }).getByText('Not saved')).toBeVisible();
  await expect(rows).toHaveText(['Characters', 'Plot', 'Terms', 'Notes', 'Places']);
  await expect(listSections(tree)).toHaveCount(5);
});

test('a section is renamed where it stands with the keyboard alone', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const field = tree.getByRole('textbox', { name: 'Name' });

  await tree.getByRole('link', { name: 'Characters' }).focus();
  await page.keyboard.press('F2');
  await expect(field).toHaveValue('Characters');
  await page.keyboard.type('People');
  await untilSaved(page, function confirm(): Promise<void> {
    return page.keyboard.press('Enter');
  });
  await expect(tree.getByRole('link', { name: 'People' })).toBeFocused();

  // An emptied name is no name, and the old one stays.
  await page.keyboard.press('F2');
  await field.fill('   ');
  await page.keyboard.press('Enter');
  await expect(tree.getByRole('link', { name: 'People' })).toBeFocused();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'People' })).toBeVisible();
});

test('a section is renamed from its menu', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const field = tree.getByRole('textbox', { name: 'Name' });

  await chooseInActions(page, 'Plot', 'Rename');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(field).toBeFocused();
  await field.fill('Story');
  // Leaving the field keeps the name as Enter does.
  await untilSaved(page, function leave(): Promise<void> {
    return tree.getByRole('button', { name: 'New section' }).focus();
  });
  await expect(listSections(tree)).toHaveText(['Characters', 'Story', 'Terms', 'Notes']);
});

test('a menu that is left for another one leaves the focus there', async function run({ page }): Promise<void> {
  const menu = page.getByRole('menu');

  await openTree(page);
  await page.getByRole('button', { name: 'Actions: Plot' }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Actions: Sections' }).click();
  await expect(menu.getByRole('menuitemradio', { name: 'By hand' })).toBeVisible();
  await untilAtRest(page);
  await expect(menu).toHaveCount(1);
  await expect(page.locator('[role="menu"]:focus-within')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Actions: Sections' })).toBeFocused();
});

test('sections are moved with the keyboard, and their new place is read out', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const sections = listSections(tree);

  await tree.getByRole('link', { name: 'Notes' }).focus();
  await untilSaved(page, function moveUp(): Promise<void> {
    return page.keyboard.press('Alt+ArrowUp');
  });
  await expect(sections).toHaveText(['Characters', 'Plot', 'Notes', 'Terms']);
  await expect(tree.getByText('Notes: 3 of 4')).toBeAttached();
  await expect(tree.getByRole('link', { name: 'Notes' })).toBeFocused();

  await untilSaved(page, function moveDown(): Promise<void> {
    return chooseInActions(page, 'Characters', 'Move down');
  });
  await expect(sections).toHaveText(['Plot', 'Characters', 'Notes', 'Terms']);

  await tree.getByRole('button', { name: 'Actions: Plot' }).click();
  await expect(page.getByRole('menuitem', { name: 'Move up' })).toBeDisabled();

  await page.reload();
  await expect(listSections(await openTree(page))).toHaveText(['Plot', 'Characters', 'Notes', 'Terms']);
});

test('a section is dragged to another place, and Escape leaves it where it was', async function run({ page }): Promise<void> {
  test.skip(isPhone(page), 'A finger has to rest first, which the next test does.');

  const tree = await openTree(page);
  const sections = listSections(tree);

  await drag(page, tree.getByRole('link', { name: 'Characters' }), tree.getByRole('link', { name: 'Notes' }));
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(sections).toHaveText(['Characters', 'Plot', 'Terms', 'Notes']);
  await expect(page).not.toHaveURL(/\/sections\//);

  await drag(page, tree.getByRole('link', { name: 'Characters' }), tree.getByRole('link', { name: 'Notes' }));
  await untilSaved(page, function drop(): Promise<void> {
    return page.mouse.up();
  });
  await expect(sections).toHaveText(['Plot', 'Terms', 'Notes', 'Characters']);
  // The click that ends a drag opens nothing.
  await expect(page).not.toHaveURL(/\/sections\//);
});

test('a finger takes a section after it has rested on it', async function run({ page, browserName }): Promise<void> {
  test.skip(!isPhone(page) || browserName !== 'chromium', 'Only here can a test rest a finger on the screen.');

  const tree = await openTree(page);
  const from = await findMiddle(tree.getByRole('link', { name: 'Characters' }));
  const to = await findMiddle(tree.getByRole('link', { name: 'Notes' }));
  const session = await page.context().newCDPSession(page);

  async function touch(type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]): Promise<void> {
    await session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  }

  await touch('touchStart', [from]);
  await expect(page.locator('html')).toHaveAttribute('data-dragging');
  await touch('touchMove', [{ x: to.x, y: to.y + 10 }]);
  await untilSaved(page, function letGo(): Promise<void> {
    return touch('touchEnd', []);
  });

  await expect(listSections(tree)).toHaveText(['Plot', 'Terms', 'Notes', 'Characters']);
  await expect(page).not.toHaveURL(/\/sections\//);
});

test('sections stand by name and by name backwards, and their own order comes back', async function run({ page }): Promise<void> {
  const tree = await openTree(page);
  const sections = listSections(tree);

  await order(page, tree, 'A to Z');
  await expect(sections).toHaveText(['Characters', 'Notes', 'Plot', 'Terms']);
  await order(page, tree, 'Z to A');
  await expect(sections).toHaveText(['Terms', 'Plot', 'Notes', 'Characters']);
  await order(page, tree, 'By hand');
  await expect(sections).toHaveText(['Characters', 'Plot', 'Terms', 'Notes']);

  // A move by hand goes on from what one sees.
  await order(page, tree, 'Z to A');
  await tree.getByRole('link', { name: 'Terms' }).focus();
  await untilSaved(page, function moveDown(): Promise<void> {
    return page.keyboard.press('Alt+ArrowDown');
  });
  await expect(sections).toHaveText(['Plot', 'Terms', 'Notes', 'Characters']);
  await tree.getByRole('button', { name: 'Actions: Sections' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'By hand' })).toBeChecked();
});

test('the name, icon and look of a section are set in the settings', async function run({ page }): Promise<void> {
  const section = page.getByRole('dialog', { name: 'Terms' });

  await openTree(page);
  await chooseInActions(page, 'Terms', 'Section settings');
  await expect(section.getByRole('button', { name: 'Dictionary' })).toHaveAttribute('aria-pressed', 'true');
  await expect(section.getByRole('button', { name: 'Slips' })).toHaveAttribute('aria-pressed', 'true');
  await expectSoundScreen(page);
  await untilSaved(page, function chooseIcon(): Promise<void> {
    return section.getByRole('button', { name: 'Places' }).click();
  });
  await untilSaved(page, function chooseLook(): Promise<void> {
    return section.getByRole('button', { name: 'Portraits' }).click();
  });
  await section.getByLabel('Name', { exact: true }).fill('World');
  await untilSaved(page, function confirm(): Promise<void> {
    return page.keyboard.press('Enter');
  });
  await page.reload();

  const renamed = page.getByRole('dialog', { name: 'World' });

  await expect(renamed.getByRole('button', { name: 'Places' })).toHaveAttribute('aria-pressed', 'true');
  await expect(renamed.getByRole('button', { name: 'Portraits' })).toHaveAttribute('aria-pressed', 'true');
});

test('the order of sections and a new one are set in the settings', async function run({ page }): Promise<void> {
  await page.goto(`${new URL(page.url()).pathname}?settings=sections`);
  await chooseInList(page, 'Order of sections', 'Z to A');
  await expectSoundScreen(page);
  await page.getByRole('dialog').getByRole('button', { name: 'New section' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'New section' }).fill('Animals');
  await untilSaved(page, function add(): Promise<void> {
    return page.keyboard.press('Enter');
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(listSections(await openTree(page))).toHaveText(['Terms', 'Plot', 'Notes', 'Characters', 'Animals']);
});

test('closing the settings of a section gives the focus back', async function run({ page }): Promise<void> {
  await openTree(page);
  await chooseInActions(page, 'Terms', 'Section settings');
  await expect(page.getByRole('dialog', { name: 'Terms' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: isPhone(page) ? 'Hide or show the list' : 'Actions: Terms' })).toBeFocused();
});

test('the first stop of Tab leads past the tree', async function run({ page, browserName }): Promise<void> {
  test.skip(browserName === 'webkit', 'Safari passes links over unless its owner has set it otherwise.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Hide or show the list' })).toBeEnabled();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the content' })).toBeFocused();
  await expectSoundScreen(page);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('an address inside a book where nothing is says so beside the tree', async function run({ page }): Promise<void> {
  const book: string = new URL(page.url()).pathname;
  const response = await page.goto(`${book}/sections/${randomUUID()}`);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'There is nothing here' })).toBeVisible();
  await expectSoundScreen(page);
  await expect(listSections(await openTree(page))).toHaveCount(4);

  if (isPhone(page))
    await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'To the book' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

async function addSection(tree: Locator, name: string): Promise<void> {
  const field = tree.getByRole('textbox', { name: 'New section' });

  await tree.getByRole('button', { name: 'New section' }).click();
  await field.fill(name);
  await field.press('Enter');
  await expect(field).toHaveCount(0);
}

async function order(page: Page, tree: Locator, name: string): Promise<void> {
  await tree.getByRole('button', { name: 'Actions: Sections' }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('menuitemradio', { name }).click();
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
}

// Presses on one thing and carries it to the lower half of another, without letting it go.
async function drag(page: Page, thing: Locator, place: Locator): Promise<void> {
  const from = await findMiddle(thing);
  const to = await findMiddle(place);

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y + 10, { steps: 6 });
}

async function findMiddle(place: Locator): Promise<{ x: number; y: number }> {
  const box = await place.boundingBox();

  if (box === null)
    throw new Error('There is nothing to take hold of');

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
