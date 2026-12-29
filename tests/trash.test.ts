import { expect, test } from '@playwright/test';
import type { Locator, Page, Request, Response } from '@playwright/test';
import { connect } from '../src/database/database.ts';
import { ageRemoved } from '../tools/book-tools.ts';
import { addBook, chooseInActions, enterAddress, findRow, findShowcase, isPhone, listSections, openShelf, openTree } from './books.ts';
import { addCard, addCards, findCard, findReadSummary, findSummary, listCards, startWriting } from './cards.ts';
import { holdBack } from './hold-back.ts';
import { expectSoundScreen, LOW_WINDOWS, untilAtRest } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const DAY: number = 24;

const SUMMARY: string = 'Keeper of the lighthouse';

// More of them than a low window can show.
const MANY: string[] = ['A name so long that a narrow window has to cut it before its end comes into sight', 'Anna', 'Mark', 'Olga', 'Vera', 'Pavel', 'Rita', 'Tom'];

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
});

test('a card is deleted from its section and comes back by Undo, at its place', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna', 'Mark', 'Olga']);
  await untilHeld(page, 'Mark', chooseInActions(page, 'Mark', 'Delete'));
  await expect(listCards(page, 'Characters')).toHaveText([/Anna/, /Olga/]);
  await expect(findCard(page, 'Characters', 'Olga')).toBeFocused();
  await expectSoundScreen(page);
  await expectCount(page, 'Characters', 2);

  await undo(page, 'Mark');
  await expect(listCards(page, 'Characters')).toHaveText([/Anna/, /Mark/, /Olga/]);
  await expectCount(page, 'Characters', 3);
});

test('after the last card the focus goes to the one before it, and then to the button that adds one', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna', 'Mark']);
  await chooseInActions(page, 'Mark', 'Delete');
  await expect(findCard(page, 'Characters', 'Anna')).toBeFocused();
  await chooseInActions(page, 'Anna', 'Delete');
  await expect(page.getByRole('main').getByText('Nothing here yet')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Card', exact: true }).first()).toBeFocused();
});

test('an open card is deleted, the page goes to its section, and the words typed last are not lost', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna', 'Mark', 'Olga']);
  await findCard(page, 'Characters', 'Mark').click();
  await startWriting(page);

  const card: string = new URL(page.url()).pathname;

  await findSummary(page).fill(SUMMARY);
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await untilAtRest(page);
  await expectSoundScreen(page);
  await findRow(page, 'More', 'Delete').click();

  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(listCards(page, 'Characters')).toHaveText([/Anna/, /Olga/]);
  await expect(findCard(page, 'Characters', 'Olga')).toBeFocused();
  await expect(page.getByText('What you wrote is still on the page.')).toHaveCount(0);

  await enterAddress(page, card);
  await expect(page.getByRole('heading', { level: 1, name: 'There is nothing here' })).toBeVisible();

  const trash = await openTrash(page);

  await expect(listTrash(trash)).toHaveText([/Mark\s*Characters, 30 days left/]);
  await expectSoundScreen(page);
  await untilSaid(page, '“Mark” is back', takeBack(trash, 'Mark'));
  await expect(trash.getByText('The trash is empty')).toBeVisible();
  await expectSoundScreen(page);
  await closeTrash(page, trash);
  // The page that said there was nothing shows the card again.
  await expect(findReadSummary(page, SUMMARY).first()).toBeVisible();
});

test('Back does not lead to a card that was deleted from its own page', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await untilSaid(page, inTrash('Anna'), findRow(page, 'More', 'Delete').click());
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(page.getByRole('main').getByText('Nothing here yet')).toBeVisible();
});

test('an open section is deleted with its cards, and one of them brings it back without the others', async function run({ page }): Promise<void> {
  await openSection(page, 'Terms');
  await addCards(page, 'Terms', ['Anchor', 'Berth', 'Mooring']);
  await untilSaid(page, inTrash('Berth'), chooseInActions(page, 'Berth', 'Delete'));

  const tree = await openTree(page);

  await untilSaid(page, inTrash('Terms'), chooseInActions(page, 'Terms', 'Delete'));
  await expect(listSections(tree)).toHaveText([/Characters/, /Plot/, /Notes/]);
  await expect(listSections(tree).filter({ hasText: 'Notes' })).toBeFocused();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters', includeHidden: true })).toBeAttached();

  const trash = await openTrash(page);

  await expect(listTrash(trash)).toHaveText([/Terms\s*Section, 2 cards, 30 days left/, /Berth\s*Terms, 30 days left/]);
  await untilSaid(page, '“Berth” is back, and so is the section “Terms”', takeBack(trash, 'Berth'));
  await expect(listTrash(trash)).toHaveText([/Anchor\s*Terms, 30 days left/, /Mooring\s*Terms, 30 days left/]);
  await closeTrash(page, trash);
  await openSection(page, 'Terms');
  await expect(listCards(page, 'Terms')).toHaveText([/Berth/]);
});

test('a section comes back by Undo with all it held', async function run({ page }): Promise<void> {
  await openSection(page, 'Notes');
  await addCards(page, 'Notes', ['Fog', 'Tide']);

  const tree = await openTree(page);

  await untilHeld(page, 'Notes', chooseInActions(page, 'Notes', 'Delete'));
  await expect(listSections(tree)).toHaveCount(3);
  await undo(page, 'Notes');
  await expect(listSections(tree)).toHaveText([/Characters/, /Plot/, /Terms/, /Notes/]);
  await openSection(page, 'Notes');
  await expect(listCards(page, 'Notes')).toHaveText([/Fog/, /Tide/]);
});

test('the Plot is renamed but not deleted, and its settings say why', async function run({ page }): Promise<void> {
  const tree = await openTree(page);

  await tree.getByRole('button', { name: 'Actions: Plot', exact: true }).click();
  await expect(findRow(page, 'Actions: Plot', 'Rename')).toBeVisible();
  await expect(findRow(page, 'Actions: Plot', 'Delete')).toHaveCount(0);
  await findRow(page, 'Actions: Plot', 'Section settings').click();

  const settings = page.getByRole('dialog', { name: 'Plot' });

  await expect(settings.getByRole('button', { name: 'Delete the section' })).toBeDisabled();
  await settings.getByRole('button', { name: 'What is this?' }).last().click();
  await expect(page.getByText('Links change at the events of this section, so it cannot be deleted.')).toBeVisible();
});

test('a section is deleted in its settings, which go on with the list of all sections', async function run({ page }): Promise<void> {
  const before: string = page.url();

  await openSection(page, 'Terms');

  const tree = await openTree(page);
  const next: string = await listSections(tree).filter({ hasText: 'Characters' }).getAttribute('href') ?? '';

  await chooseInActions(page, 'Terms', 'Section settings');
  await page.getByRole('dialog', { name: 'Terms' }).getByRole('button', { name: 'Delete the section' }).click();

  const all = page.getByRole('dialog', { name: 'All sections' });

  await expect(all.getByRole('list').last().getByRole('button')).toHaveText(['Characters', 'Plot', 'Notes']);
  await expect(all.getByRole('list').last().getByRole('button', { name: 'Notes' })).toBeFocused();
  await expect(page).toHaveURL(`${next}?settings=sections`);
  await untilAtRest(page);
  await expectSoundScreen(page);

  // Back closes the settings, as ever, and then leads past the page of the section, which would show nothing.
  await page.goBack();
  await expect(all).toHaveCount(0);
  await expect(page).toHaveURL(next);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(before);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

test('settings closed right after a section was deleted there stay closed when the next page comes', async function run({ page }): Promise<void> {
  const { next, release } = await deleteTermsInSettings(page);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'All sections' })).toHaveCount(0);
  release();
  await expect(page).toHaveURL(next);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'All sections' })).toHaveCount(0);
});

test('settings turned to another pane right after a section was deleted there stay at it when the next page comes', async function run({ page }): Promise<void> {
  const { next, release } = await deleteTermsInSettings(page);

  await page.getByRole('dialog', { name: 'All sections' }).getByRole('list').last().getByRole('button', { name: 'Notes' }).click();
  await expect(page.getByRole('dialog', { name: 'Notes' })).toBeVisible();
  release();
  await expect(page).toHaveURL(new RegExp(`${next}\\?settings=section\\.`));
  await expect(page.getByRole('dialog', { name: 'Notes' })).toBeVisible();
});

test('two sections deleted one right after the other leave the page of a third', async function run({ page }): Promise<void> {
  await openSection(page, 'Terms');

  const tree = await openTree(page);
  const first: string = await listSections(tree).filter({ hasText: 'Characters' }).getAttribute('href') ?? '';
  // The page that comes after the first deletion is still on its way at the second one.
  const release = await holdBack(page, function isFirst(request: Request): boolean {
    return request.method() === 'GET' && new URL(request.url()).pathname === first;
  });

  await untilSaid(page, inTrash('Terms'), chooseInActions(page, 'Terms', 'Delete'));

  const said = untilSaid(page, inTrash('Characters'), chooseInActions(page, 'Characters', 'Delete'));

  await expect(listSections(tree)).toHaveText([/Plot/, /Notes/]);
  release();
  await said;
  await expect(page.getByRole('heading', { level: 1, name: 'Plot', includeHidden: true })).toBeAttached();
});

test('a card deleted while the page is still being read after another one does not show again', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna', 'Mark', 'Olga']);

  const { pathname } = new URL(page.url());
  const release = await holdBack(page, function isReading(request: Request): boolean {
    return request.method() === 'GET' && new URL(request.url()).pathname === pathname;
  });

  await untilSaid(page, inTrash('Anna'), chooseInActions(page, 'Anna', 'Delete'));

  const said = untilSaid(page, inTrash('Mark'), chooseInActions(page, 'Mark', 'Delete'));

  await expect(listCards(page, 'Characters')).toHaveText([/Olga/]);

  const seen = page.waitForFunction(function isBack(): boolean {
    return [...document.querySelectorAll('#content li')].some(function isMark({ textContent }): boolean {
      return textContent.includes('Mark');
    });
  }, undefined, { timeout: 4000 }).then(function tell(): boolean {
    return true;
  }, function tell(): boolean {
    return false;
  });

  release();
  await said;
  expect(await seen).toBe(false);
  await expectCount(page, 'Characters', 1);
});

test('a notice over the settings can be answered without closing them', async function run({ page }): Promise<void> {
  await openTree(page);
  await chooseInActions(page, 'Terms', 'Section settings');
  await untilHeld(page, 'Terms', page.getByRole('dialog', { name: 'Terms' }).getByRole('button', { name: 'Delete the section' }).click());

  const all = page.getByRole('dialog', { name: 'All sections' });

  await expect(all.getByRole('button', { name: 'Terms' })).toHaveCount(0);
  await undo(page, 'Terms');
  await expect(all.getByRole('button', { name: 'Terms' }).last()).toBeVisible();
});

test('a book goes from the showcase to the trash of the shelf, and the next one takes its place', async function run({ page }): Promise<void> {
  await addBook(page, 'Winter Post');
  await openShelf(page);

  const showcase = findShowcase(page);

  await expect(showcase.getByRole('heading', { level: 1 })).toHaveText('Winter Post');
  await showcase.getByRole('button', { name: 'Actions: Winter Post' }).click();
  await expect(findRow(page, 'Actions: Winter Post', 'Delete')).toBeVisible();
  await expectSoundScreen(page);
  await untilSaid(page, inTrash('Winter Post'), findRow(page, 'Actions: Winter Post', 'Delete').click());
  await expect(showcase.getByRole('heading', { level: 1 })).toHaveText('The Glass Harbour');
  await expect(showcase.getByRole('button', { name: 'Actions: The Glass Harbour' })).toBeFocused();

  await page.getByRole('button', { name: 'Trash', exact: true }).click();

  const trash = page.getByRole('dialog', { name: 'Trash', exact: true });

  await expect(listTrash(trash)).toHaveText([/Winter Post\s*Book, 30 days left/]);
  await expectSoundScreen(page);
  await takeBack(trash, 'Winter Post');
  await expect(trash.getByText('The trash is empty')).toBeVisible();
  await expect(trash.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Trash', exact: true })).toBeFocused();
  // It was the one she was in last, and lies in the showcase again.
  await expect(showcase.getByRole('heading', { level: 1 })).toHaveText('Winter Post');
});

test('the last book leaves an empty shelf, and comes back by Undo', async function run({ page }): Promise<void> {
  await openShelf(page);
  await untilHeld(page, 'The Glass Harbour', chooseInActions(page, 'The Glass Harbour', 'Delete'));
  await expect(page.getByRole('heading', { level: 1, name: 'No books yet' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Book', exact: true })).toBeFocused();
  await undo(page, 'The Glass Harbour');
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('The Glass Harbour');
});

test('a cover below is deleted, and the focus goes to the next cover', async function run({ page }): Promise<void> {
  for (const name of ['Winter Post', 'The Salt Road', 'Night Tram']) {
    await addBook(page, name);
  }

  await openShelf(page);
  await chooseInActions(page, 'The Salt Road', 'Delete');
  await expect(page.getByRole('button', { name: 'Take “The Salt Road” from the shelf' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Take “Winter Post” from the shelf' })).toBeFocused();
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('Night Tram');
});

test('an open book is deleted in its settings, and the page goes to the shelf', async function run({ page }): Promise<void> {
  await addBook(page, 'Winter Post');

  const tree = await openTree(page);

  await tree.getByRole('button', { name: 'Winter Post' }).click();
  await findRow(page, 'Winter Post', 'Name and cover').click();
  await untilHeld(page, 'Winter Post', page.getByRole('dialog', { name: 'Name and cover' }).getByRole('button', { name: 'Delete the book' }).click());
  await expect(page).toHaveURL('/books');
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('The Glass Harbour');
  await expect(page.getByRole('button', { name: 'Actions: The Glass Harbour' })).toBeFocused();

  // Back leads past the book, whose page would show nothing.
  await page.goBack();
  await expect(page).toHaveURL('/books');
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('The Glass Harbour');
  await undo(page, 'Winter Post');
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('Winter Post');
});

test('a book is deleted in the settings over the shelf, which close with it', async function run({ page }): Promise<void> {
  await addBook(page, 'Winter Post');
  await openShelf(page);
  await chooseInActions(page, 'Winter Post', 'Name and cover');

  const settings = page.getByRole('dialog', { name: 'Name and cover' });

  await untilSaid(page, inTrash('Winter Post'), settings.getByRole('button', { name: 'Delete the book' }).click());
  await expect(settings).toHaveCount(0);
  await expect(findShowcase(page).getByRole('heading', { level: 1 })).toHaveText('The Glass Harbour');
  await expect(page.getByRole('button', { name: 'Actions: The Glass Harbour' })).toBeFocused();
});

test('a card is deleted and taken back with the keyboard alone', async function run({ page }): Promise<void> {
  test.skip(isPhone(page), 'A phone has no keyboard of its own.');

  await addCards(page, 'Characters', ['Anna', 'Mark']);
  await findCard(page, 'Characters', 'Anna').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Actions: Anna' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(findRow(page, 'Actions: Anna', 'Delete')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(findCard(page, 'Characters', 'Mark')).toBeFocused();
  await expect(findNotice(page, inTrash('Anna'))).toBeVisible();
  // The page has been read again, and the trash with it.
  await expectCount(page, 'Characters', 1);

  const tree = await openTree(page);
  const row = tree.getByRole('button', { name: 'Trash', exact: true });

  await row.focus();
  await page.keyboard.press('Enter');

  const trash = page.getByRole('dialog', { name: 'Trash', exact: true });

  await expect(trash.getByRole('button', { name: 'Take back' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trash.getByText('The trash is empty')).toBeVisible();
  await expect(trash.getByRole('button', { name: 'Close' })).toBeFocused();

  // The first press closes the name that hangs under the cross.
  const hint = page.getByText('Close', { exact: true });

  await expect(hint).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(hint).toHaveCount(0);
  await expect(trash).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(row).toBeFocused();
  await expect(listCards(page, 'Characters')).toHaveText([/Anna/, /Mark/]);
});

test('in the last three days the trash warns, and says when a thing goes', async function run({ page }): Promise<void> {
  const database = connect(process.env.DATABASE_URL ?? '');

  await addCards(page, 'Characters', ['Anna', 'Mark', 'Olga', 'Vera']);

  try {
    for (const [name, hours] of [['Anna', 29 * DAY + 1], ['Mark', 27 * DAY + 1], ['Olga', 26 * DAY + 1], ['Vera', 1]] as [string, number][]) {
      const address: string = await findCard(page, 'Characters', name).getAttribute('href') ?? '';

      await untilSaid(page, inTrash(name), chooseInActions(page, name, 'Delete'));
      await ageRemoved(database, 'cards', address.split('/').at(-1) ?? '', hours);
    }
  } finally {
    await database.destroy();
  }

  await page.reload();

  const trash = await openTrash(page);

  await expect(listTrash(trash)).toHaveText([/Vera\s*Characters, 30 days left/, /Olga\s*Characters, 4 days left/, /Mark\s*Characters, 3 days left/, /Anna\s*Characters, disappears tomorrow/]);

  const usual: string = await colourOf(trash.getByText('4 days left', { exact: true }));

  expect(await colourOf(trash.getByText('30 days left', { exact: true }))).toBe(usual);
  expect(await colourOf(trash.getByText('3 days left', { exact: true }))).not.toBe(usual);
  expect(await colourOf(trash.getByText('disappears tomorrow', { exact: true }))).not.toBe(usual);
  await expectSoundScreen(page);

  // The focus goes down the list as its rows go.
  await takeBack(trash, 'Olga');
  await expect(listTrash(trash)).toHaveCount(3);
  await expect(listTrash(trash).filter({ hasText: 'Mark' }).getByRole('button')).toBeFocused();
});

test('the trash fits into a low window with more in it than it can show', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', MANY);
  await openTree(page);
  await chooseInActions(page, 'Characters', 'Delete');

  const trash = await openTrash(page);

  await takeBack(trash, 'Characters');
  await closeTrash(page, trash);
  await openSection(page, 'Characters');

  for (const name of MANY) {
    await untilSaid(page, inTrash(name), chooseInActions(page, name, 'Delete'));
  }

  const full = await openTrash(page);

  for (const size of LOW_WINDOWS) {
    await page.setViewportSize(size);
    await expect(full.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
    await expect(full.getByRole('heading', { name: 'Trash', exact: true })).toBeInViewport({ ratio: 1 });
    await listTrash(full).last().scrollIntoViewIfNeeded();
    await expect(listTrash(full).last().getByRole('button')).toBeInViewport({ ratio: 1 });
    await expectSoundScreen(page);
  }
});

test('another window shows that a card is gone and that it is back, and what was typed there is kept with it', async function run({ page, context }): Promise<void> {
  await addCards(page, 'Characters', ['Anna']);

  const address: string = await findCard(page, 'Characters', 'Anna').getAttribute('href') ?? '';
  const other = await context.newPage();

  await other.goto(address);
  await startWriting(other);

  // The words are still on their way when the card is deleted.
  const release = await holdBack(other, function isSaving(request: Request): boolean {
    return request.method() === 'POST';
  });
  const deleted = page.waitForResponse(function isAnswer(response: Response): boolean {
    return response.request().method() === 'POST';
  });

  await findSummary(other).fill(SUMMARY);
  await page.bringToFront();
  await chooseInActions(page, 'Anna', 'Delete');
  await deleted;
  release();
  await other.bringToFront();
  await expect(other.getByRole('heading', { level: 1, name: 'There is nothing here' })).toBeVisible();
  await page.bringToFront();

  // The trash, unlike the notice, waits for as long as two windows need.
  const trash = await openTrash(page);

  await takeBack(trash, 'Anna');
  await expect(trash.getByText('The trash is empty')).toBeVisible();
  await closeTrash(page, trash);
  await expect(findCard(page, 'Characters', 'Anna')).toContainText(SUMMARY);
  await other.bringToFront();
  await expect(findSummary(other)).toHaveValue(SUMMARY);
});

test('a deletion that was not saved is said so, and nothing has gone', async function run({ page }): Promise<void> {
  await addCards(page, 'Characters', ['Anna']);
  await page.route('**/*', async function cut(route): Promise<void> {
    if (route.request().method() === 'POST')
      await route.abort();
    else
      await route.continue();
  });
  await untilSaid(page, 'Not saved', chooseInActions(page, 'Anna', 'Delete'));
  await expect(findCard(page, 'Characters', 'Anna')).toBeVisible();
  await expect(findNotice(page, inTrash('Anna'))).toHaveCount(0);

  await findCard(page, 'Characters', 'Anna').click();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await findRow(page, 'More', 'Delete').click();
  await expect(findNotice(page, 'Not saved').first()).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
});

// Deletes the section Terms from its own page. The page that comes in its place is on its way until it is let go.
async function deleteTermsInSettings(page: Page): Promise<{ next: string; release: () => void }> {
  await openSection(page, 'Terms');

  const tree = await openTree(page);
  const next: string = await listSections(tree).filter({ hasText: 'Characters' }).getAttribute('href') ?? '';

  function isNext(request: Request): boolean {
    return request.method() === 'GET' && new URL(request.url()).pathname === next;
  }

  await chooseInActions(page, 'Terms', 'Section settings');

  const release = await holdBack(page, isNext);
  const asked = page.waitForRequest(isNext);

  await page.getByRole('dialog', { name: 'Terms' }).getByRole('button', { name: 'Delete the section' }).click();
  await asked;

  return { next, release };
}

function findNotice(page: Page, words: string): Locator {
  return page.getByRole('region', { name: 'Notices' }).getByText(words, { exact: true });
}

function inTrash(name: string): string {
  return `“${name}” is in the trash`;
}

// Looks for a notice from the moment on in which something is pressed: on a slow computer the press alone can take as long
// as a notice stays.
async function untilSaid(page: Page, words: string, pressed: Promise<void>): Promise<void> {
  await Promise.all([pressed, expect(findNotice(page, words)).toBeVisible()]);
}

// Deletes a thing and keeps the mouse on the notice, which stays there until it is answered.
async function untilHeld(page: Page, name: string, pressed: Promise<void>): Promise<void> {
  await Promise.all([pressed, findNotice(page, inTrash(name)).hover()]);
}

async function undo(page: Page, name: string): Promise<void> {
  const notice = page.getByRole('region', { name: 'Notices' }).getByRole('dialog').filter({ hasText: inTrash(name) });

  await untilSaid(page, `“${name}” is back`, notice.getByRole('button', { name: 'Undo' }).click());
}

async function colourOf(words: Locator): Promise<string> {
  return words.evaluate(function read(element: Element): string {
    return getComputedStyle(element).color;
  });
}

// The trash of the open book, from the foot of its tree.
async function openTrash(page: Page): Promise<Locator> {
  const tree = await openTree(page);

  await tree.getByRole('button', { name: 'Trash', exact: true }).click();

  const trash = page.getByRole('dialog', { name: 'Trash', exact: true });

  await expect(trash).toBeVisible();

  return trash;
}

async function closeTrash(page: Page, trash: Locator): Promise<void> {
  await trash.getByRole('button', { name: 'Close' }).click();
  await expect(trash).toHaveCount(0);
  await untilAtRest(page);
}

function listTrash(trash: Locator): Locator {
  return trash.getByRole('list', { name: 'Trash' }).getByRole('listitem');
}

async function takeBack(trash: Locator, name: string): Promise<void> {
  await listTrash(trash).filter({ hasText: name }).first().getByRole('button', { name: 'Take back' }).click();
}

async function openSection(page: Page, name: string): Promise<void> {
  const tree = await openTree(page);

  await listSections(tree).filter({ hasText: name }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

// How many cards the tree says a section holds.
async function expectCount(page: Page, section: string, count: number): Promise<void> {
  const tree = await openTree(page);

  await expect(tree.getByRole('listitem').filter({ hasText: section })).toContainText(`${count} card`);

  if (isPhone(page))
    await page.keyboard.press('Escape');
}
