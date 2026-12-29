import { expect, test } from '@playwright/test';
import type { Locator, Page, Request } from '@playwright/test';
import { addBook, chooseInActions, findShowcase, isPhone, listSections, openShelf, openTree } from './books.ts';
import { isChange, untilSaved } from './choices.ts';
import { addCard, addCards, clickCrumb, expectHeadings, findCard, findName, findNothing, findSummary, listCards, startWriting, stopWriting, untilKept } from './cards.ts';
import { drag, findMiddle, findPoint, takeFinger } from './drag.ts';
import { holdBack } from './hold-back.ts';
import { expectSoundScreen, untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const NAMES: string[] = ['Anna', 'Mark', 'Lena', 'Ivan', 'Olga'];

// From this width of the window the cards of a section stand beside an open card.
const WIDE: number = 1024;

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
});

test('cards are moved with Alt and an arrow, their new place is read out, and the focus stays on them', async function run({ page }): Promise<void> {
  const cards = listCards(page, 'Characters');

  await addCards(page, 'Characters', NAMES);
  await expect(cards).toContainText(NAMES);
  await expectSoundScreen(page);

  await findCard(page, 'Characters', 'Anna').focus();
  await untilSaved(page, function moveLater(): Promise<void> {
    return page.keyboard.press('Alt+ArrowRight');
  });
  await expect(cards).toContainText(['Mark', 'Anna', 'Lena', 'Ivan', 'Olga']);
  await expect(page.getByText('Anna: 2 of 5')).toBeAttached();
  await expect(findCard(page, 'Characters', 'Anna')).toBeFocused();

  await untilSaved(page, function moveDown(): Promise<void> {
    return page.keyboard.press('Alt+ArrowDown');
  });
  await expect(cards).toContainText(['Mark', 'Lena', 'Anna', 'Ivan', 'Olga']);
  await expect(page.getByText('Anna: 3 of 5')).toBeAttached();
  await expect(findCard(page, 'Characters', 'Anna')).toBeFocused();

  await untilSaved(page, function moveEarlier(): Promise<void> {
    return page.keyboard.press('Alt+ArrowLeft');
  });
  await expect(cards).toContainText(['Mark', 'Anna', 'Lena', 'Ivan', 'Olga']);
  await expect(page.getByText('Anna: 2 of 5')).toBeAttached();

  // Opening a card stays what Enter does, and no move leaves the section.
  await expect(page).not.toHaveURL(/\/cards\//);
  await page.reload();
  await expect(cards).toContainText(['Mark', 'Anna', 'Lena', 'Ivan', 'Olga']);
});

test('a card is dragged to another place, and Escape leaves it where it was', async function run({ page }): Promise<void> {
  test.skip(isPhone(page), 'A finger has to rest first, which the next test does.');

  const cards = listCards(page, 'Characters');

  await addCards(page, 'Characters', NAMES);
  await drag(page, findCard(page, 'Characters', 'Anna'), findCard(page, 'Characters', 'Olga'), { x: 20, y: 0 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(cards).toContainText(NAMES);
  await expect(page).not.toHaveURL(/\/cards\//);

  await drag(page, findCard(page, 'Characters', 'Anna'), findCard(page, 'Characters', 'Olga'), { x: 20, y: 0 });
  await untilSaved(page, function drop(): Promise<void> {
    return page.mouse.up();
  });
  await expect(cards).toContainText(['Mark', 'Lena', 'Ivan', 'Olga', 'Anna']);
  // The click that ends a drag opens nothing.
  await expect(page).not.toHaveURL(/\/cards\//);

  await page.reload();
  await expect(cards).toContainText(['Mark', 'Lena', 'Ivan', 'Olga', 'Anna']);
});

test('a finger takes a card after it has rested on it', async function run({ page, browserName }): Promise<void> {
  test.skip(!isPhone(page) || browserName !== 'chromium', 'Only here can a test rest a finger on the screen.');

  await addCards(page, 'Characters', NAMES);

  const from = await findMiddle(findCard(page, 'Characters', 'Anna'));
  // The next one, which is on the screen with it.
  const to = await findMiddle(findCard(page, 'Characters', 'Mark'));
  const touch = await takeFinger(page);

  await touch('touchStart', [from]);
  await expect(page.locator('html')).toHaveAttribute('data-dragging');
  await touch('touchMove', [{ x: to.x + 20, y: to.y }]);
  await untilSaved(page, function letGo(): Promise<void> {
    return touch('touchEnd', []);
  });

  await expect(listCards(page, 'Characters')).toContainText(['Mark', 'Anna', 'Lena', 'Ivan', 'Olga']);
  await expect(page).not.toHaveURL(/\/cards\//);
});

test('slips in one column land by the half of a slip that is lower or higher, whatever side the finger is on', async function run({ page, browserName }): Promise<void> {
  test.skip(!isPhone(page) || browserName !== 'chromium', 'Only here can a test rest a finger on the screen, and a column of slips is the one of a phone.');

  const cards = listCards(page, 'Terms');
  const touch = await takeFinger(page);

  await goToSection(page, 'Terms');
  await addCards(page, 'Terms', ['Alpha', 'Beta', 'Gamma']);
  await expect(cards).toContainText(['Alpha', 'Beta', 'Gamma']);

  // The finger is in the left half of the slip in both drops.
  async function carry(thing: string, place: string, down: number): Promise<void> {
    const from = await findMiddle(findCard(page, 'Terms', thing));
    const to = await findPoint(findCard(page, 'Terms', place), 0.25, down);

    await touch('touchStart', [from]);
    await expect(page.locator('html')).toHaveAttribute('data-dragging');
    await touch('touchMove', [to]);
    await untilSaved(page, function letGo(): Promise<void> {
      return touch('touchEnd', []);
    });
  }

  await carry('Alpha', 'Beta', 0.75);
  await expect(cards).toContainText(['Beta', 'Alpha', 'Gamma']);

  await carry('Gamma', 'Beta', 0.25);
  await expect(cards).toContainText(['Gamma', 'Beta', 'Alpha']);
  await expect(page).not.toHaveURL(/\/cards\//);
});

test('cards stand by name and by name backwards, and their own order comes back', async function run({ page }): Promise<void> {
  const cards = listCards(page, 'Characters');

  await addCards(page, 'Characters', NAMES);
  await order(page, 'A to Z');
  await expect(cards).toContainText(['Anna', 'Ivan', 'Lena', 'Mark', 'Olga']);
  await order(page, 'Z to A');
  await expect(cards).toContainText(['Olga', 'Mark', 'Lena', 'Ivan', 'Anna']);
  await page.reload();
  await expect(cards).toContainText(['Olga', 'Mark', 'Lena', 'Ivan', 'Anna']);
  await order(page, 'By hand');
  await expect(cards).toContainText(NAMES);

  // A move goes on from what one sees.
  await order(page, 'Z to A');
  await findCard(page, 'Characters', 'Lena').focus();
  await untilSaved(page, function moveLater(): Promise<void> {
    return page.keyboard.press('Alt+ArrowRight');
  });
  await expect(cards).toContainText(['Olga', 'Mark', 'Ivan', 'Lena', 'Anna']);
  await page.getByRole('button', { name: 'Order', exact: true }).click();
  await expect(page.getByRole('menuitemradio', { name: 'By hand' })).toBeChecked();
});

test('the plot, whose cards stay in the order of the story, has no menu of order', async function run({ page }): Promise<void> {
  await expect(page.getByRole('button', { name: 'Order', exact: true })).toBeVisible();

  const tree = await openTree(page);

  await listSections(tree).getByText('Plot').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Plot' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Card', exact: true }).first()).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Order', exact: true })).toHaveCount(0);
});

test('the menu of a section puts its cards in order, and the plot has no such row', async function run({ page }): Promise<void> {
  const cards = listCards(page, 'Characters');

  await addCards(page, 'Characters', NAMES);

  const tree = await openTree(page);

  await tree.getByRole('button', { name: 'Actions: Characters', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Order of cards' }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('menuitemradio', { name: 'A to Z', exact: true }).click();
  });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);

  // By the keys, since the name of the button that has the focus again hangs over the next one.
  await tree.getByRole('button', { name: 'Actions: Plot', exact: true }).press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Order of cards' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);

  // On a phone the tree lies over the page, which is out of reach until it is closed;
  // the first press closes the name that hangs under the button.
  if (isPhone(page)) {
    await expect(async function closeTree(): Promise<void> {
      await page.keyboard.press('Escape');
      await expect(tree).toHaveCount(0, { timeout: 1000 });
    }).toPass();
  }

  await expect(cards).toContainText(['Anna', 'Ivan', 'Lena', 'Mark', 'Olga']);
});

test('cards are found by their name and their summary, and none is moved while some are hidden', async function run({ page }): Promise<void> {
  const search = page.getByRole('searchbox', { name: 'Search: Characters' });
  const cards = listCards(page, 'Characters');
  const sent = collectChanges(page);

  await addSummarised(page, [['Anna', 'Keeper of the lighthouse'], ['Mark', 'Sails the ferry'], ['Lena', ''], ['Ivan', 'Mends the lamp']]);
  await expect(cards).toContainText(['Anna', 'Mark', 'Lena', 'Ivan']);

  await search.fill('ann');
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText(['Anna']);

  // Words of the summary, in any order.
  await search.fill('lamp mends');
  await expect(cards).toContainText(['Ivan']);
  await expect(cards).toHaveCount(1);

  await search.fill('zzz');

  const nothing = findNothing(page, 'zzz');

  await expect(nothing.shown).toBeVisible();
  // A screen reader is told it as well, since it does not look at what stood there before.
  await expect(nothing.spoken).toBeAttached();
  await expect(cards).toHaveCount(0);
  await expectSoundScreen(page);

  // Lena has it in her name and Ivan in his summary.
  sent.length = 0;
  await search.fill('en');
  await expect(cards).toHaveCount(2);
  await findCard(page, 'Characters', 'Lena').focus();

  const section: string = page.url();
  // The same keys take the browser back, so the page has to be the one to take them.
  await page.evaluate(function listen(): void {
    addEventListener('keydown', function note(event: KeyboardEvent): void {
      if (event.key === 'ArrowLeft')
        document.documentElement.dataset.taken = String(event.defaultPrevented);
    });
  });
  await page.keyboard.press('Alt+ArrowLeft');
  await expect(page.locator('html')).toHaveAttribute('data-taken', 'true');
  await page.keyboard.press('Alt+ArrowRight');
  await expect(page).toHaveURL(section);
  await search.fill('');
  await expect(cards).toContainText(['Anna', 'Mark', 'Lena', 'Ivan']);
  expect(sent).toEqual([]);

  // Escape empties the field.
  await search.fill('mark');
  await expect(cards).toHaveCount(1);
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(cards).toHaveCount(4);
});

test('the cards of the section stand beside an open card, mark it, and follow its name at once', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) < WIDE, 'The list stands beside a card from 1024 px.');

  const aside = page.getByRole('complementary', { name: 'Characters' });
  const links = aside.getByRole('link');

  await addCards(page, 'Characters', ['Anna', 'Mark', 'Lena']);
  await findCard(page, 'Characters', 'Anna').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(links).toContainText(['Anna', 'Mark', 'Lena']);
  await expect(aside.getByRole('link', { name: 'Anna' })).toHaveAttribute('aria-current', 'page');
  await expect(aside.getByRole('link', { name: 'Mark' })).not.toHaveAttribute('aria-current', 'page');
  await expectSoundScreen(page);

  await aside.getByRole('link', { name: 'Mark' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await expect(aside.getByRole('link', { name: 'Mark' })).toHaveAttribute('aria-current', 'page');
  await expect(aside.getByRole('link', { name: 'Anna' })).not.toHaveAttribute('aria-current', 'page');

  // The name shows in the list before it is saved.
  const letGo = await holdBack(page, isChangeOfCard);

  await startWriting(page);
  await findName(page).fill('Mark Stone');
  await findSummary(page).fill('Sails the ferry');
  await expect(aside.getByRole('link', { name: 'Mark Stone' })).toContainText('Sails the ferry');
  letGo();
  await untilKept(page);

  // Its own search, which moves nothing and leaves the page where it is.
  const search = aside.getByRole('searchbox', { name: 'Search: Characters' });

  await search.fill('len');
  await expect(links).toHaveCount(1);
  await expect(links).toContainText(['Lena']);
  await search.fill('zzz');
  await expect(findNothing(aside, 'zzz').shown).toBeVisible();
  await expect(findNothing(aside, 'zzz').spoken).toBeAttached();
  await expect(page.getByRole('main').getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Mark Stone');
  await search.fill('');
  await expect(links).toHaveCount(3);

  // Moved by keys, where it stands. The open card is read out by the name it has on the page.
  await aside.getByRole('link', { name: 'Mark Stone' }).focus();
  await untilSaved(page, function moveEarlier(): Promise<void> {
    return page.keyboard.press('Alt+ArrowUp');
  });
  await expect(aside.getByText('Mark Stone: 1 of 3')).toBeAttached();
  await untilSaved(page, function moveBack(): Promise<void> {
    return page.keyboard.press('Alt+ArrowDown');
  });
  await expect(links).toContainText(['Anna', 'Mark Stone', 'Lena']);

  await aside.getByRole('link', { name: 'Lena' }).focus();
  await untilSaved(page, function moveEarlier(): Promise<void> {
    return page.keyboard.press('Alt+ArrowUp');
  });
  await expect(links).toContainText(['Anna', 'Lena', 'Mark Stone']);
  await expect(aside.getByText('Lena: 2 of 3')).toBeAttached();
  await expect(aside.getByRole('link', { name: 'Lena' })).toBeFocused();
  await page.reload();
  await expect(links).toContainText(['Anna', 'Lena', 'Mark Stone']);
});

test('an open card keeps the search and the place of the list while others are opened from it, and another section starts empty', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) < WIDE, 'The list stands beside a card from 1024 px.');

  const aside = page.getByRole('complementary', { name: 'Characters' });
  const list = aside.getByRole('list');
  const search = aside.getByRole('searchbox', { name: 'Search: Characters' });

  async function readScroll(): Promise<number> {
    return list.evaluate(function read(box: HTMLElement): number {
      return box.scrollTop;
    });
  }

  await addCards(page, 'Characters', [...NAMES, 'Pavel', 'Rita', 'Sven', 'Tom']);
  // Low enough that the list has to be scrolled.
  await page.setViewportSize({ width: widthOf(page), height: 380 });

  // The card that is opened is brought into view, where the list has been left at the top.
  await findCard(page, 'Characters', 'Tom').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tom' })).toBeVisible();
  await expect(aside.getByRole('link', { name: 'Tom' })).toBeInViewport();

  await list.evaluate(function scrollSome(box: HTMLElement): void {
    box.scrollTop = 120;
  });

  const left: number = await readScroll();

  expect(left).toBeGreaterThan(0);
  await aside.getByRole('link', { name: 'Ivan' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ivan' })).toBeVisible();
  await expect.poll(readScroll).toBe(left);

  // The words typed stay in the search, and the list shows only what they find.
  await search.fill('an');
  await expect(aside.getByRole('link')).toContainText(['Anna', 'Ivan']);
  await aside.getByRole('link', { name: 'Anna' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(search).toHaveValue('an');
  await expect(aside.getByRole('link')).toHaveCount(2);

  await goToSection(page, 'Terms');
  await addCard(page, 'Glass');
  await expect(page.getByRole('complementary', { name: 'Terms' }).getByRole('searchbox', { name: 'Search: Terms' })).toHaveValue('');
});

test('a search that would hide the open card is not taken back when the list is made, and is forgotten', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) < WIDE, 'The list stands beside a card from 1024 px.');

  const aside = page.getByRole('complementary', { name: 'Characters' });
  const search = aside.getByRole('searchbox', { name: 'Search: Characters' });

  await addCards(page, 'Characters', NAMES);
  await findCard(page, 'Characters', 'Anna').click();
  await search.fill('an');
  await expect(aside.getByRole('link')).toContainText(['Anna', 'Ivan']);

  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Mark').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await expect(search).toHaveValue('');
  await expect(aside.getByRole('link')).toContainText(NAMES);
  await expect(aside.getByRole('link', { name: 'Mark' })).toHaveAttribute('aria-current', 'page');

  // What was forgotten does not come back with the next card.
  await aside.getByRole('link', { name: 'Olga' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Olga' })).toBeVisible();
  await expect(search).toHaveValue('');
});

test('the cards of the section are not beside an open card in a narrow window', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) >= WIDE, 'A wider window has the list beside the card.');

  await addCard(page, 'Anna');
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeAttached();
  await expect(page.locator('aside[aria-label="Characters"]')).toBeHidden();
  await expect(page.getByRole('complementary')).toHaveCount(0);
});

test('the list beside a card is made wider by the keys and by dragging, and keeps its width', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) < WIDE, 'The list stands beside a card from 1024 px.');

  const edge = page.getByRole('complementary', { name: 'Characters' }).getByRole('separator', { name: 'Width of the column' });

  await addCards(page, 'Characters', ['Anna', 'Mark']);
  await findCard(page, 'Characters', 'Anna').click();
  await expect(edge).toHaveAttribute('aria-valuenow', '288');
  await expect(edge).toHaveAttribute('aria-valuemin', '200');
  await expect(edge).toHaveAttribute('aria-valuemax', '480');

  // Dragged twice in a row: words selected by the first time would be carried away by the second instead of the edge.
  await pull(page, edge, 100);
  await expect(edge).toHaveAttribute('aria-valuenow', '388');
  await pull(page, edge, -100);
  await expect(edge).toHaveAttribute('aria-valuenow', '288');

  await edge.focus();
  await untilSaved(page, function widen(): Promise<void> {
    return page.keyboard.press('ArrowRight');
  });
  await expect(edge).toHaveAttribute('aria-valuenow', '304');

  // Beyond its limit it goes no further.
  await pull(page, edge, -250);
  await expect(edge).toHaveAttribute('aria-valuenow', '200');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeEnabled();
  await expect(edge).toHaveAttribute('aria-valuenow', '200');

  // The width goes with the reader and not with the card.
  await page.getByRole('complementary', { name: 'Characters' }).getByRole('link', { name: 'Mark' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await expect(edge).toHaveAttribute('aria-valuenow', '200');
});

test('the crumb leads to the section, and Back to the page before, after Edit and Done as well', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna', 'Mark']);

  const section: string = page.url();

  await findCard(page, 'Characters', 'Anna').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await startWriting(page);
  await stopWriting(page);
  await startWriting(page);
  await stopWriting(page);
  await page.goBack();
  await expect(page).toHaveURL(section);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();

  // A card that is new opens written, and Back leaves it as well.
  await page.getByRole('button', { name: 'Card', exact: true }).first().click();
  await expect(findName(page)).toBeFocused();
  await page.keyboard.type('Lena');
  await untilKept(page);
  await stopWriting(page);
  await page.goBack();
  await expect(page).toHaveURL(section);
  await expect(findCard(page, 'Characters', 'Lena')).toBeVisible();

  await findCard(page, 'Characters', 'Mark').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await clickCrumb(page, 'Characters');
  await expect(page).toHaveURL(section);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

test('the crumb of a section with a long name does not run over the buttons', async function run({ page }): Promise<void> {
  const name: string = 'Wide'.repeat(15);

  await addCards(page, 'Characters', ['Anna']);

  const tree = await openTree(page);

  await tree.getByRole('link', { name: 'Characters' }).focus();
  await page.keyboard.press('F2');
  await tree.getByRole('textbox', { name: 'Name' }).fill(name);
  await untilSaved(page, function confirm(): Promise<void> {
    return page.keyboard.press('Enter');
  });
  await page.reload();
  await findCard(page, name, 'Anna').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();

  const edit = page.getByRole('button', { name: 'Edit', exact: true });
  const link = page.getByRole('navigation', { name: 'Where you are' }).getByRole('link', { name });

  await expect(edit).toBeEnabled();

  const crumb = await link.boundingBox();
  const button = await edit.boundingBox();

  if (crumb === null || button === null)
    throw new Error('The header has no crumb or no button here');

  expect(crumb.x + crumb.width).toBeLessThanOrEqual(button.x);
  await expectSoundScreen(page);
});

test('the cross of the search clears it where it is pressed, and lies inside the field', async function run({ page }): Promise<void> {
  const search = page.getByRole('searchbox', { name: 'Search: Characters' });
  const cross = page.getByRole('button', { name: 'Clear', exact: true });

  await search.fill('Anna');

  const field = await search.boundingBox();
  const button = await cross.boundingBox();

  if (field === null || button === null)
    throw new Error('The search has no field or no cross here');

  expect(button.x).toBeGreaterThanOrEqual(field.x);
  expect(button.x + button.width).toBeLessThanOrEqual(field.x + field.width);
  expect(button.y).toBeGreaterThanOrEqual(field.y);
  expect(button.y + button.height).toBeLessThanOrEqual(field.y + field.height);

  // The button moves a pixel while it is pressed, and a press in its middle still has to end on it.
  const middle = await findMiddle(cross);

  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  await page.mouse.up();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
});

test('the crumb leads to the section after cards were opened one from another, and Back goes through them', async function run({ page }): Promise<void> {
  test.skip(widthOf(page) < WIDE, 'Cards are opened from one another by the list beside them.');

  const aside = page.getByRole('complementary', { name: 'Characters' });

  await addCards(page, 'Characters', ['Anna', 'Mark', 'Lena']);

  const section: string = page.url();

  await findCard(page, 'Characters', 'Anna').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await aside.getByRole('link', { name: 'Mark' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await aside.getByRole('link', { name: 'Lena' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lena' })).toBeVisible();
  await startWriting(page);
  await stopWriting(page);

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Mark' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: 'Lena' })).toBeVisible();

  await clickCrumb(page, 'Characters');
  await expect(page).toHaveURL(section);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Lena' })).toBeVisible();
});

test('the starting headings are set in the settings of the section, for the next new card only', async function run({ page }): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'Characters' });
  const chips = dialog.getByRole('list', { name: 'Texts' }).getByRole('listitem');
  const add = dialog.getByRole('textbox', { name: 'Add', exact: true });
  const notices = page.getByRole('region', { name: 'Notices' });

  await addCard(page, 'Anna');
  await clickCrumb(page, 'Characters');
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();

  await openSettings(page);
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Secret']);
  await expectSoundScreen(page);

  await untilSaved(page, function removeOne(): Promise<void> {
    return dialog.getByRole('button', { name: 'Remove “Secret”' }).click();
  });
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal']);
  await add.fill('Habits');
  await untilSaved(page, function addOne(): Promise<void> {
    return add.press('Enter');
  });
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Habits']);

  // A heading that is there already is refused, whatever its case.
  await add.fill('goal');
  await add.press('Enter');
  await notices.getByText('“goal” is already in the list').hover();
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Habits']);

  // The settings stay open when a notice is answered, so the next one is said as well.
  await add.fill('habits');
  await notices.getByRole('button', { name: 'Close', includeHidden: true }).click();
  await expect(notices.getByText('“habits” is already in the list')).toBeVisible();

  // A name that is typed is not lost when the settings close, by Escape or by Back.
  await add.fill('Voice');
  await untilSaved(page, function closeByEscape(): Promise<void> {
    return add.press('Escape');
  });
  await expect(dialog).toHaveCount(0);
  await openSettings(page);
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Habits', 'Voice']);

  await add.fill('Quirk');
  await untilSaved(page, async function closeByBack(): Promise<void> {
    await page.goBack();
  });
  await expect(dialog).toHaveCount(0);
  await openSettings(page);
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Habits', 'Voice', 'Quirk']);

  // A name that is there already is dropped when the settings close, and nobody is told.
  await add.fill('QUIRK');
  await add.press('Escape');
  await expect(dialog).toHaveCount(0);
  // Asked once: a notice can go by itself, and waiting for none would then succeed.
  expect(await notices.getByText('“QUIRK” is already in the list').count()).toBe(0);
  await openSettings(page);
  await expect(chips).toHaveText(['Appearance', 'Personality', 'Goal', 'Habits', 'Voice', 'Quirk']);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Card', exact: true }).first()).toBeEnabled();

  await addCard(page, 'Mark');
  await expectHeadings(page, ['Appearance', 'Personality', 'Goal', 'Habits', 'Voice', 'Quirk']);
  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Anna').click();
  await startWriting(page);
  await expectHeadings(page, ['Appearance', 'Personality', 'Goal', 'Secret']);
});

test('the question mark of the settings opens a dialog that has a name and says its words', async function run({ page }): Promise<void> {
  const hint = page.getByRole('dialog', { name: 'What is this?' });

  await openSettings(page);
  await page.getByRole('dialog', { name: 'Characters' }).getByRole('button', { name: 'What is this?' }).click();
  await expect(hint).toBeVisible();
  await expect(hint).toContainText('Existing cards stay as they are.');
  await expectSoundScreen(page);
});

test('how many cards each section holds shows in the tree, orders the sections, and shows on the shelf with the first four', async function run({ page }): Promise<void> {
  const count = page.getByRole('heading', { level: 1, name: 'Characters' }).locator('xpath=ancestor::header');

  await addCards(page, 'Characters', ['Anna', 'Mark', 'Lena']);
  await expect(count.getByText('3', { exact: true })).toBeVisible();
  await goToSection(page, 'Notes');
  await addCards(page, 'Notes', ['Cipher', 'Map']);
  await goToSection(page, 'Plot');
  await addCards(page, 'Plot', ['Storm']);

  const tree = await openTree(page);

  await expectCounts(tree, { Characters: '3 cards', Plot: '1 card', Terms: '0 cards', Notes: '2 cards' });
  await expect(listSections(tree)).toContainText(['Characters', 'Plot', 'Terms', 'Notes']);

  await openShelf(page);

  const showcase = findShowcase(page);

  await expect(showcase.getByText(/^6 cards, last changed /)).toBeVisible();
  await expect(showcase.getByRole('list', { name: 'The Glass Harbour' }).getByRole('link')).toContainText(['Anna', 'Mark', 'Lena', 'Storm']);
  await expectSoundScreen(page);

  await page.getByRole('link', { name: 'Open the book' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();

  const opened = await openTree(page);

  await opened.getByRole('button', { name: 'Actions: Sections' }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('menuitemradio', { name: 'By number of cards' }).click();
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(listSections(opened)).toContainText(['Characters', 'Notes', 'Plot', 'Terms']);

  await page.reload();
  await expect(listSections(await openTree(page))).toContainText(['Characters', 'Notes', 'Plot', 'Terms']);
  await openShelf(page);
  await expect(findShowcase(page).getByRole('list', { name: 'The Glass Harbour' }).getByRole('link')).toContainText(['Anna', 'Mark', 'Lena', 'Cipher']);
});

// Opens the settings of the section Characters from the tree.
async function openSettings(page: Page): Promise<void> {
  await openTree(page);
  await chooseInActions(page, 'Characters', 'Section settings');
}

function widthOf(page: Page): number {
  return page.viewportSize()?.width ?? 0;
}

// Opens a section by the tree, which on a phone has to be brought out first.
async function goToSection(page: Page, name: string): Promise<void> {
  await listSections(await openTree(page)).getByText(name).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

// What each section says of how many cards it holds, beside its name.
async function expectCounts(tree: Locator, counts: Record<string, string>): Promise<void> {
  for (const [section, words] of Object.entries(counts)) {
    await expect(tree.getByRole('listitem').filter({ hasText: section }).getByText(words, { exact: true })).toBeAttached();
  }
}

async function order(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: 'Order', exact: true }).click();
  await untilSaved(page, function choose(): Promise<void> {
    return page.getByRole('menuitemradio', { name, exact: true }).click();
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
}

// Adds cards with their summaries, and ends in their section.
async function addSummarised(page: Page, cards: [string, string][]): Promise<void> {
  for (const [name, summary] of cards) {
    await addCard(page, name);

    if (summary !== '') {
      await findSummary(page).fill(summary);
      await untilKept(page);
    }

    await clickCrumb(page, 'Characters');
    await expect(findCard(page, 'Characters', name)).toBeVisible();
  }
}

function isChangeOfCard(request: Request): boolean {
  return isChange(request) && request.url().endsWith('/changes');
}

function collectChanges(page: Page): Request[] {
  const sent: Request[] = [];

  page.on('request', function note(request): void {
    if (isChange(request))
      sent.push(request);
  });

  return sent;
}

async function pull(page: Page, edge: Locator, by: number): Promise<void> {
  // An edge that is still on its way to a new width would be missed.
  await untilAtRest(page);

  const box = await edge.boundingBox();

  if (box === null)
    throw new Error('The list has no edge here');

  await page.mouse.move(box.x + box.width / 2, 400);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + by, 400, { steps: 4 });
  await untilSaved(page, function letGo(): Promise<void> {
    return page.mouse.up();
  });
}
