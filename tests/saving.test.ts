import { expect, test } from '@playwright/test';
import type { Page, Request } from '@playwright/test';
import { connect } from '../src/database/database.ts';
import { addBook, chooseInActions, enterAddress, openTree } from './books.ts';
import { isChange } from './choices.ts';
import { addCard, clickCrumb, findCard, findHeadings, findName, findText, startWriting, stopWriting, untilKept } from './cards.ts';
import { expectSoundScreen } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const UNSAVED: string = 'Not saved. What you wrote is still on the page.';
const SIGNED_OUT: string = 'You are signed out. What you wrote is still on the page.';

const WRITTEN: RegExp = /edit=1/;
const SETTINGS: RegExp = /settings=/;

// Markdown the editor would write in other signs.
const FOREIGN: string = '__Grey__ eyes\n\n* calm\n* quiet';

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
  await addCard(page, 'Anna');
});

// An answer that is still held when a test is over has nowhere to go.
test.afterEach(async function letGoOfAnswers({ page }): Promise<void> {
  if (!page.isClosed())
    await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('opening a card and looking at it in both ways stores nothing', async function run({ page }): Promise<void> {
  const sent = watchChanges(page);
  const database = connect(process.env.DATABASE_URL ?? '');

  await database.updateTable('texts').set({ body: FOREIGN }).where('card', '=', new URL(page.url()).pathname.split('/').at(-1) ?? '').where('name', '=', 'Appearance').execute();
  await database.destroy();
  await page.reload();
  await expect(findText(page, 'Appearance').getByRole('listitem')).toHaveText(['calm', 'quiet']);
  await findText(page, 'Appearance').click();
  await page.keyboard.press('ArrowDown');
  await stopWriting(page);
  await startWriting(page);
  await findText(page, 'Goal').click();
  await stopWriting(page);
  await enterAddress(page, '/books');
  await expect(page.getByRole('link', { name: 'Open the book' })).toBeVisible();
  expect(sent).toEqual([]);
});

test('what is typed is saved by itself, also while the typing goes on', async function run({ page }): Promise<void> {
  const sent = watchChanges(page);

  await findText(page, 'Appearance').click();

  for (let word: number = 1; word <= 15; word += 1) {
    await page.keyboard.type(`word${word} `);
    await page.waitForTimeout(200);
  }

  // Nowhere was there half a second of rest.
  expect(sent.length).toBeGreaterThan(0);
  await untilKept(page);
  await page.reload();
  await expect(findText(page, 'Appearance')).toContainText('word1 word2');
  await expect(findText(page, 'Appearance')).toContainText('word15');
});

test('what was typed a moment before the page is loaded again is there', async function run({ page }): Promise<void> {
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await page.reload();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('what was typed a moment before the page is closed is there in a new one', async function run({ page, context }): Promise<void> {
  const address: string = page.url();

  await findName(page).fill('Anna Berg');
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await page.close({ runBeforeUnload: true });
  await expectOnceStored(await context.newPage(), address, 'Grey eyes');
});

test('the last words of a text too long to be sent whole are saved when the page is closed', async function run({ page, context }): Promise<void> {
  const address: string = page.url();

  await findText(page, 'Appearance').click();
  await page.keyboard.insertText('Маяк молчит. '.repeat(6000));
  await untilKept(page);
  await page.keyboard.type('Конец');
  await page.close({ runBeforeUnload: true });
  await expectOnceStored(await context.newPage(), address, 'Маяк молчит. Конец');
});

test('what was typed a moment before the card is left is on the page one goes to', async function run({ page }): Promise<void> {
  await findName(page).fill('Anna Berg');
  await clickCrumb(page, 'Characters');
  await expect(page.getByRole('main').getByRole('list', { name: 'Characters' }).getByRole('link', { name: 'Anna Berg' })).toBeVisible();
  await page.goBack();
  await expect(findName(page)).toHaveValue('Anna Berg');
});

test('what could not be saved stays on the page, is told of everywhere, and is saved by trying again', async function run({ page }): Promise<void> {
  const strip = page.getByRole('alert').filter({ hasText: UNSAVED });
  const dialogs: string[] = [];

  await page.route('**/changes', async function lose(route): Promise<void> {
    await route.abort('connectionfailed');
  });
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await expect(strip).toBeVisible();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
  await expect(page.getByRole('main').getByText('Not saved', { exact: true }).first()).toBeAttached();
  await expectSoundScreen(page);

  // It goes along to other pages, and the card is as it was left when one comes back.
  await clickCrumb(page, 'Characters');
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(strip).toBeVisible();
  await page.goBack();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');

  page.on('dialog', async function stay(dialog): Promise<void> {
    dialogs.push(dialog.type());
    await dialog.dismiss();
  });
  await findText(page, 'Appearance').click();
  await page.close({ runBeforeUnload: true });
  await expect.poll(function count(): string[] {
    return dialogs;
  }).toEqual(['beforeunload']);

  await page.unroute('**/changes');
  await strip.getByRole('button', { name: 'Try again' }).focus();
  await page.keyboard.press('Enter');
  await expect(strip).toHaveCount(0);
  // The button that had the focus is gone, and the page goes on having it.
  await expect(page.locator('body')).not.toBeFocused();
  await page.reload();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('without a connection the page stays as it is, and is saved by itself when the connection returns', async function run({ page, context }): Promise<void> {
  const strip = page.getByRole('alert').filter({ hasText: UNSAVED });

  await findText(page, 'Appearance').click();
  await context.setOffline(true);
  await page.keyboard.type('Grey eyes');
  await expect(strip).toBeVisible();

  // Reading the page again now would have the browser load it anew, and the words would go with it.
  await comeBack(page);
  await page.waitForTimeout(1000);
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');

  await context.setOffline(false);
  await expect(strip).toHaveCount(0);
  await untilKept(page);

  const other = await context.newPage();

  await other.goto(page.url());
  await expect(findText(other, 'Appearance')).toHaveText('Grey eyes');
});

test('an author who was signed out is told so, and what waits is saved once she is back', async function run({ page, context }): Promise<void> {
  const strip = page.getByRole('alert').filter({ hasText: SIGNED_OUT });
  const cookies = await context.cookies();

  await context.clearCookies();
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await expect(strip).toBeVisible();
  await expect(strip.getByRole('link', { name: 'Sign in' })).toHaveAttribute('target', '_blank');
  await expectSoundScreen(page);
  await comeBack(page);
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');

  await context.addCookies(cookies);
  await comeBack(page);
  await expect(strip).toHaveCount(0);
  await page.reload();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('a text that is added right after a word was typed appears, although the word was saved first', async function run({ page }): Promise<void> {
  const { promise: added, resolve: noteAdded } = Promise.withResolvers<void>();
  const { promise, resolve: letGo } = Promise.withResolvers<void>();

  // The answer to the added text is read before the word is saved, and comes after it.
  await page.route('**/cards/*?*', async function hold(route): Promise<void> {
    if (!isChange(route.request()))
      return route.continue();

    const response = await route.fetch();

    noteAdded();
    await promise;
    await route.fulfill({ response });
  });
  await page.route('**/changes', async function wait(route): Promise<void> {
    await added;
    await route.continue();
  });
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey');
  await page.getByRole('main').getByRole('button', { name: 'Text', exact: true }).click();
  await untilKept(page);
  letGo();
  await expect(findHeadings(page)).toHaveCount(5);
  await expect(findHeadings(page).last()).toBeFocused();
  await expect(findText(page, 'Appearance')).toHaveText('Grey');
});

test('two windows on one card keep what was written in both, and each shows it without being loaded again', async function run({ page, context }): Promise<void> {
  const other = await context.newPage();

  await other.goto(page.url());
  await expect(findText(other, 'Personality')).toBeVisible();

  await Promise.all([
    writeInto(page, 'Appearance', 'Grey eyes'),
    writeInto(other, 'Personality', 'Stubborn'),
  ]);

  for (const window of [page, other]) {
    await expect(findText(window, 'Appearance')).toHaveText('Grey eyes');
    await expect(findText(window, 'Personality')).toHaveText('Stubborn');
  }

  // In one and the same text the later words stay.
  await findText(page, 'Appearance').fill('Green eyes');
  await expect(findText(other, 'Appearance')).toHaveText('Green eyes');
  await findText(other, 'Appearance').fill('Brown eyes');
  await expect(findText(page, 'Appearance')).toHaveText('Brown eyes');
  await page.reload();
  await expect(findText(page, 'Appearance')).toHaveText('Brown eyes');
  await expect(findText(page, 'Personality')).toHaveText('Stubborn');
});

test('what another window has written shows although it was read before the own words were saved', async function run({ page, context }): Promise<void> {
  const other = await context.newPage();
  const { read, letGo } = await holdPages(page);

  await other.goto(page.url());
  await writeInto(other, 'Personality', 'Stubborn');

  // This window has read the card without the words that are saved next, and is answered only after them.
  await read;
  await writeInto(page, 'Appearance', 'Grey eyes');
  letGo();
  await expect(findText(page, 'Personality')).toHaveText('Stubborn');
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('a card that is read shows what another window has written on it', async function run({ page, context }): Promise<void> {
  const reader = await context.newPage();

  await reader.goto(page.url().replace('?edit=1', ''));
  await expect(reader.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await findName(page).fill('Anna Berg');
  await writeInto(page, 'Appearance', 'Grey eyes');
  await expect(reader.getByRole('heading', { level: 1, name: 'Anna Berg' })).toBeVisible();
  await expect(reader.getByText('Grey eyes')).toBeVisible();
});

test('a window that has heard nothing shows what was written once it is seen again', async function run({ page, context }): Promise<void> {
  const deaf = await context.newPage();

  await deaf.addInitScript(function stopEars(): void {
    Reflect.deleteProperty(window, 'BroadcastChannel');
  });
  await deaf.goto(page.url().replace('?edit=1', ''));
  await expect(deaf.getByRole('button', { name: 'Edit', exact: true })).toBeEnabled();
  await writeInto(page, 'Appearance', 'Grey eyes');
  await expect(deaf.getByText('Grey eyes')).toHaveCount(0);
  await comeBack(deaf);
  await expect(deaf.getByText('Grey eyes')).toBeVisible();
});

// The page is read again after Done, and for as long as that takes everything else has to go on.
test('what is pressed right after Done shows at once, and is still there when the page has been read again', async function run({ page }): Promise<void> {
  const documents: string[] = watchDocuments(page);

  await writeInto(page, 'Appearance', 'Grey eyes');

  const { read, letGo } = await holdPages(page);

  await stopWriting(page);
  await read;
  await startWriting(page);
  await expect(page).toHaveURL(WRITTEN);
  await stopWriting(page);
  await openPane(page);
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await openPane(page);
  letGo();

  // Next.js writes the address again when it has the page.
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(SETTINGS);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // A page that was loaded anew would have lost whatever was not saved yet.
  expect(documents).toEqual([]);
  await startWriting(page);
  await page.reload();
  await expect(findName(page)).toBeVisible();
});

test('Back leads to the section although it is pressed while the card is read again', async function run({ page }): Promise<void> {
  await writeInto(page, 'Appearance', 'Grey eyes');

  const { read, letGo } = await holdPages(page);

  await stopWriting(page);
  await read;
  await page.goBack();
  letGo();
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(findCard(page, 'Characters', 'Anna')).toBeVisible();
});

test('a second Back that is pressed before the section has come leads to the card before it', async function run({ page }): Promise<void> {
  const written: string = page.url();

  await writeInto(page, 'Appearance', 'Grey eyes');
  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Anna').click();
  await startWriting(page);
  await writeInto(page, 'Personality', 'Stubborn');
  await stopWriting(page);

  // What was kept of the section is out of date by now, so the server is asked for it.
  await page.waitForTimeout(1000);

  const { read, letGo } = await holdPages(page);

  await page.goBack();
  await read;
  await page.goBack();
  letGo();
  await expect(page).toHaveURL(written);
  await page.waitForTimeout(1000);
  await expect(findName(page)).toHaveValue('Anna');
  await expect(findText(page, 'Personality')).toHaveText('Stubborn');
});

test('settings that were open when the page was loaded again are closed by Back, and the address says so for good', async function run({ page }): Promise<void> {
  await openPane(page);
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Characters' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // The card is read twice after it was loaded again, the second time two seconds later.
  await page.waitForTimeout(3000);
  await expect(page).not.toHaveURL(SETTINGS);
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // The card is still written, and closing it is a change of the same address.
  await expect(page).toHaveURL(WRITTEN);
  await stopWriting(page);
  await expect(page).not.toHaveURL(WRITTEN);
});

// Opens the settings from the tree, which on a phone has to be brought out first and is gone by the time they are closed.
async function openPane(page: Page): Promise<void> {
  await openTree(page);
  await chooseInActions(page, 'Characters', 'Section settings');
  await expect(page.getByRole('dialog', { name: 'Characters' })).toBeVisible();
}

// Tells the page that it is seen again, as when another window has covered it.
async function comeBack(page: Page): Promise<void> {
  await page.evaluate(function tell(): void {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

async function writeInto(page: Page, heading: string, words: string): Promise<void> {
  await findText(page, heading).click();
  await page.keyboard.type(words);
  await untilKept(page);
}

// The answers of the server to a page that asks for others.
interface Held {
  // Fulfilled once the server has answered for the first time.
  read: Promise<void>;
  letGo: () => void;
}

// Has every page read at once, and keeps the answers on their way until they are let go.
async function holdPages(page: Page): Promise<Held> {
  const { promise: read, resolve: noteRead } = Promise.withResolvers<void>();
  const { promise, resolve: letGo } = Promise.withResolvers<void>();

  await page.route('**/books/**', async function hold(route): Promise<void> {
    if (route.request().method() !== 'GET')
      return route.continue();

    const response = await route.fetch();

    noteRead();
    await promise;
    await route.fulfill({ response });
  });

  return { read, letGo };
}

// The addresses that are loaded whole.
function watchDocuments(page: Page): string[] {
  const loaded: string[] = [];

  page.on('request', function note(request): void {
    if (request.isNavigationRequest())
      loaded.push(request.url());
  });

  return loaded;
}

// The messages that change a card, as the page sends them.
function watchChanges(page: Page): Request[] {
  const sent: Request[] = [];

  page.on('request', function note(request): void {
    if (request.url().endsWith('/changes'))
      sent.push(request);
  });

  return sent;
}

// The last message of a page that was closed may still be on its way when the next page asks.
async function expectOnceStored(page: Page, address: string, words: string): Promise<void> {
  await expect(async function look(): Promise<void> {
    await page.goto(address);
    await expect(findText(page, 'Appearance')).toBeVisible();
    await expect(findText(page, 'Appearance')).toContainText(words, { timeout: 1000 });
  }).toPass();
}
