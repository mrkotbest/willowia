import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { LONGEST_TEXT } from '../src/books/text.ts';
import { connect } from '../src/database/database.ts';
import { addBook, enterAddress, listSections, openTree } from './books.ts';
import { chooseInList } from './choices.ts';
import { addCard, addCards, clickCrumb, expectHeadings, findCard, findHeadings, findName, findRead, findReadSummary, findSummary, findText, findTool, startWriting, stopWriting, untilKept } from './cards.ts';
import { expectSoundScreen } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

// Lists nested deeper than this cannot be held by the editor.
const TOO_DEEP: string = '- '.repeat(25);

// Words that Markdown or HTML would make into something else.
const SIGNS: { heading: string; words: string }[] = [
  { heading: 'Appearance', words: '<b>bold</b> & <script>' },
  { heading: 'Personality', words: '2*3*4' },
  { heading: 'Goal', words: '1984. The year it began.' },
];

const DIALOGUE: string = '- Hello, said Anna.';

// Short paragraphs, so that a few texts of them are longer than any window and are as high written as they are read.
const LONG_WORDS: string = 'Anna waits.\n'.repeat(100);

// What none of those words may become.
const MADE: string = 'b, script, em, strong, ul, ol, li';

// How many presses of Tab are enough to cross the whole page.
const MOST_TABS: number = 60;

test.use({ locale: 'en-GB' });

test.beforeEach(async function enter({ page }): Promise<void> {
  await signIn(page, inventAddress());
  await addBook(page, 'The Glass Harbour');
});

test('a new card opens written, with the focus in its name, and is read after it is done', async function run({ page }): Promise<void> {
  await page.getByRole('button', { name: 'Card', exact: true }).first().click();
  await expect(findName(page)).toBeFocused();
  await expectHeadings(page, ['Appearance', 'Personality', 'Goal', 'Secret']);
  await expect(findText(page, 'Appearance')).toBeVisible();
  await expect(page.getByText('Write here…')).toHaveCount(4);
  await expectSoundScreen(page);

  await page.keyboard.type('Anna');
  await findSummary(page).fill('The keeper of the lighthouse');
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await expect(page.getByText('Write here…')).toHaveCount(3);
  await untilKept(page);
  await stopWriting(page);

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(findReadSummary(page, 'The keeper of the lighthouse')).toBeVisible();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(['Appearance']);
  await expect(findRead(page, 'Appearance')).toContainText('Grey eyes');
  await expect(main.locator('textarea, [contenteditable="true"], input:not([type="search"])')).toHaveCount(0);
  await expectSoundScreen(page);
});

test('a card left without a name is read when it is opened again, and is shown as Untitled', async function run({ page }): Promise<void> {
  const main = page.getByRole('main');
  const edit = page.getByRole('button', { name: 'Edit', exact: true });

  await page.getByRole('button', { name: 'Card', exact: true }).first().click();
  await expect(findName(page)).toBeFocused();
  await stopWriting(page);
  await expect(main.getByRole('heading', { level: 1, name: 'Untitled' })).toBeVisible();

  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Untitled').click();
  await expect(main.getByRole('heading', { level: 1, name: 'Untitled' })).toBeVisible();
  await expect(edit).toBeEnabled();
  await expect(findName(page)).toHaveCount(0);

  await enterAddress(page, page.url().replace('?edit=1', ''));
  await expect(main.getByRole('heading', { level: 1, name: 'Untitled' })).toBeVisible();
  await expect(edit).toBeEnabled();
  await expect(findName(page)).toHaveCount(0);

  // Pressing Edit leaves the focus on the button, which becomes Done.
  await startWriting(page);
  await expect(page.getByRole('button', { name: 'Done', exact: true })).toBeFocused();
  await expect(findName(page)).not.toBeFocused();
});

test('a card of the plot starts with a description only', async function run({ page }): Promise<void> {
  const tree = await openTree(page);

  await listSections(tree).getByText('Plot').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Plot' })).toBeVisible();
  await page.getByRole('button', { name: 'Card', exact: true }).first().click();
  await expect(findName(page)).toBeFocused();
  await expectHeadings(page, ['Description']);
});

test('bold, italic and both lists are read back after the page is loaded again', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');

  // By the tools.
  await findText(page, 'Appearance').click();
  await findTool(page, 'Bold').click();
  await page.keyboard.type('strong');
  await findTool(page, 'Bold').click();
  await page.keyboard.type(' and ');
  await findTool(page, 'Italic').click();
  await page.keyboard.type('slanted');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ControlOrMeta+Shift+7');
  await page.keyboard.type('first');
  await page.keyboard.press('Enter');
  await page.keyboard.type('second');

  // By the keys.
  await findText(page, 'Personality').click();
  await page.keyboard.press('ControlOrMeta+B');
  await page.keyboard.type('keyed strong');
  await page.keyboard.press('ControlOrMeta+B');
  await page.keyboard.type(' and ');
  await page.keyboard.press('ControlOrMeta+I');
  await page.keyboard.type('keyed slanted');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ControlOrMeta+Shift+8');
  await page.keyboard.type('apple');
  await page.keyboard.press('Enter');
  await page.keyboard.type('pear');

  await findText(page, 'Goal').click();
  await findTool(page, 'List').click();
  await page.keyboard.type('to sail');
  await page.keyboard.press('Enter');
  await page.keyboard.type('to return');

  await findText(page, 'Secret').click();
  await findTool(page, 'Numbered list').click();
  await page.keyboard.type('one');
  await page.keyboard.press('Enter');
  await page.keyboard.type('two');
  await untilKept(page);

  await page.reload();
  await expect(findText(page, 'Secret')).toBeVisible();
  await stopWriting(page);
  await expectFormatted(page);
  await page.reload();
  await expectFormatted(page);
});

test('words that look like signs come back as the words that were typed, and make no element', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');

  for (const { heading, words } of SIGNS) {
    await findText(page, heading).click();
    await page.keyboard.insertText(words);
  }

  // Typed at the start of a line these signs would make a list, and a pasted line is no such typing.
  await findText(page, 'Secret').click();
  await pasteInto(findText(page, 'Secret'), DIALOGUE);
  await untilKept(page);
  await page.reload();
  await expect(findText(page, 'Secret')).toHaveText(DIALOGUE);

  for (const { heading, words } of [...SIGNS, { heading: 'Secret', words: DIALOGUE }]) {
    await expect(findText(page, heading)).toHaveText(words);
    await expect(findText(page, heading).locator(MADE)).toHaveCount(0);
  }

  await stopWriting(page);

  for (const { heading, words } of [...SIGNS, { heading: 'Secret', words: DIALOGUE }]) {
    await expect(findRead(page, heading)).toContainText(words);
    await expect(findRead(page, heading).locator(MADE)).toHaveCount(0);
  }
});

test('a text that cannot be read is shown as its words, the rest of the card as usual, and is mended in a plain field', async function run({ page }): Promise<void> {
  const database = connect(process.env.DATABASE_URL ?? '');

  await addCard(page, 'Anna');
  await findText(page, 'Personality').click();
  await page.keyboard.type('Stubborn');
  await untilKept(page);

  const address: string = page.url().replace('?edit=1', '');
  const card: string = address.slice(address.lastIndexOf('/') + 1);

  await database.updateTable('texts').set({ body: `${TOO_DEEP}Deep words` }).where('card', '=', card).where('name', '=', 'Appearance').execute();
  await database.destroy();

  await page.goto(address);
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(findRead(page, 'Appearance')).toContainText('Deep words');
  await expect(findRead(page, 'Appearance').locator('ul, ol, li')).toHaveCount(0);
  await expect(findRead(page, 'Personality')).toContainText('Stubborn');
  await expectSoundScreen(page);

  await startWriting(page);
  await expect(findText(page, 'Appearance')).toHaveJSProperty('tagName', 'TEXTAREA');
  await expect(findText(page, 'Appearance')).toHaveValue(`${TOO_DEEP}Deep words`);
  await expect(findText(page, 'Personality')).toHaveText('Stubborn');
  await expect(findText(page, 'Personality')).toHaveAttribute('contenteditable', 'true');

  await findText(page, 'Appearance').fill('Mended words');
  await untilKept(page);
  await page.reload();
  await expect(findText(page, 'Appearance')).toHaveText('Mended words');
  await expect(findText(page, 'Appearance')).toHaveAttribute('contenteditable', 'true');
});

test('texts are added, renamed and removed, with the others of the card and of other cards left as they were', async function run({ page }): Promise<void> {
  const notices = page.getByRole('region', { name: 'Notices' });
  const add = page.getByRole('main').getByRole('button', { name: 'Text', exact: true });
  const remove = page.getByRole('main').getByRole('button', { name: 'Remove the text' });

  await addCards(page, 'Characters', ['Anna', 'Mark']);
  await findCard(page, 'Characters', 'Mark').click();
  await startWriting(page);
  await findText(page, 'Goal').click();
  await page.keyboard.type('To sail');
  await untilKept(page);
  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Anna').click();
  await startWriting(page);
  await expectHeadings(page, ['Appearance', 'Personality', 'Goal', 'Secret']);

  // Added: the focus goes to the heading, and the text is named by it.
  await add.click();
  await expect(findHeadings(page)).toHaveCount(5);
  await expect(findHeadings(page).last()).toBeFocused();
  await page.keyboard.type('Habits');
  await findText(page, 'Habits').click();
  await page.keyboard.type('Tea at dawn');
  await untilKept(page);

  // Renamed.
  await findHeadings(page).nth(2).fill('Wish');
  await expect(findText(page, 'Wish')).toBeVisible();
  await expect(findText(page, 'Goal')).toHaveCount(0);
  await untilKept(page);
  await expectSoundScreen(page);

  // Removed, and brought back.
  await remove.nth(3).click();
  await expectHeadings(page, ['Appearance', 'Personality', 'Wish', 'Habits']);
  await expect(notices.getByText('Text removed')).toBeVisible();
  await notices.getByRole('button', { name: 'Undo' }).click();
  await expectHeadings(page, ['Appearance', 'Personality', 'Wish', 'Secret', 'Habits']);
  await expect(findHeadings(page).nth(3)).toBeFocused();
  await untilKept(page);

  // All removed, and none comes back.
  for (let left: number = 5; left > 0; left -= 1) {
    await remove.first().click();
    await expect(findHeadings(page)).toHaveCount(left - 1);
  }

  await expect(add).toBeFocused();
  await untilKept(page);
  await page.reload();
  await expect(add).toBeEnabled();
  await expect(findHeadings(page)).toHaveCount(0);

  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Mark').click();
  await startWriting(page);
  await expectHeadings(page, ['Appearance', 'Personality', 'Goal', 'Secret']);
  await expect(findText(page, 'Goal')).toHaveText('To sail');
});

test('a card is copied as text: its name, its summary and each text under its heading', async function run({ page, context, browserName }): Promise<void> {
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  } else {
    await page.addInitScript(keepCopied);
    await page.reload();
  }

  await addCard(page, 'Anna');
  await findSummary(page).fill('The keeper of the lighthouse');
  await findText(page, 'Appearance').click();
  await findTool(page, 'Bold').click();
  await page.keyboard.type('Grey');
  await findTool(page, 'Bold').click();
  await page.keyboard.type(' eyes');
  await findText(page, 'Goal').click();
  await page.keyboard.type('To light the lamp');
  await untilKept(page);
  await stopWriting(page);

  await page.getByRole('button', { name: 'Copy as text' }).click();
  await expect(page.getByRole('region', { name: 'Notices' }).getByText('The card is copied as text')).toBeVisible();

  const copied: string = await page.evaluate(function read(): Promise<string> | string {
    const stored: string | undefined = (window as unknown as { copied?: string }).copied;

    return stored ?? navigator.clipboard.readText();
  });

  // A clipboard of Windows keeps its own line ends.
  expect(copied.replaceAll('\r\n', '\n')).toBe('Anna\n\nThe keeper of the lighthouse\n\nAppearance\nGrey eyes\n\nGoal\nTo light the lamp');
});

test('the words of the author stay as they were when the interface changes its language', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');
  await findSummary(page).fill('The keeper of the lighthouse');
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await untilKept(page);

  const address: string = page.url().replace('?edit=1', '');

  await page.goto(`${address}?settings=look`);
  await chooseInList(page, 'Language', 'Русский');
  await expect(page.getByRole('dialog', { name: 'Вид' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Изменить', exact: true })).toBeVisible();
  await expectRead(page);

  await page.reload();
  await expectRead(page);
  await page.getByRole('button', { name: 'Изменить', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Имя', exact: true })).toHaveValue('Anna');
  await expect(page.getByRole('textbox', { name: 'Кто это или что это', exact: true })).toHaveValue('The keeper of the lighthouse');
  await expect(page.getByRole('textbox', { name: 'Заголовок', exact: true }).first()).toHaveValue('Appearance');
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('a card that is only read does not load the editor, and pressing Edit loads it', async function run({ page }): Promise<void> {
  const scripts = new Set<string>();

  await addCard(page, 'Anna');
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await untilKept(page);

  // A route keeps the browser from taking scripts out of its cache, where they would not show.
  await page.route('**/_next/static/**', function pass(route): Promise<void> {
    return route.continue();
  });
  page.on('request', function note(request): void {
    if (request.resourceType() === 'script')
      scripts.add(request.url());
  });

  await page.goto(page.url().replace('?edit=1', ''));
  await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeEnabled();
  await expect(findRead(page, 'Appearance')).toContainText('Grey eyes');
  await page.waitForLoadState('networkidle');

  expect(scripts.size).toBeGreaterThan(0);
  expect(await holdEditor(page, scripts)).toBe(false);

  await startWriting(page);
  await expect(findText(page, 'Appearance')).toHaveAttribute('contenteditable', 'true');
  await page.waitForLoadState('networkidle');
  expect(await holdEditor(page, scripts)).toBe(true);
});

test('a card is read and written with the keyboard alone, and the focus is never held', async function run({ page }): Promise<void> {
  const edit = page.getByRole('button', { name: 'Edit', exact: true });
  const done = page.getByRole('button', { name: 'Done', exact: true });

  await addCard(page, 'Anna');
  await clickCrumb(page, 'Characters');
  await findCard(page, 'Characters', 'Anna').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(edit).toBeEnabled();

  await tabTo(page, edit, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(done).toBeFocused();

  await tabTo(page, findName(page), 'Tab');
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('Anna Berg');
  await tabTo(page, findSummary(page), 'Tab');
  await page.keyboard.type('The keeper');
  await tabTo(page, findText(page, 'Appearance'), 'Tab');
  await page.keyboard.type('Grey eyes');
  await page.keyboard.press('Tab');
  await expect(findText(page, 'Appearance')).not.toBeFocused();

  await tabTo(page, done, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(edit).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Anna Berg' })).toBeVisible();
  await expect(findReadSummary(page, 'The keeper')).toBeVisible();
  await expect(findRead(page, 'Appearance')).toContainText('Grey eyes');
});

test('a long card that is only read is scrolled by the keys', async function run({ page }): Promise<void> {
  await addLongCard(page, ['Appearance']);

  const box = page.getByRole('region', { name: 'Anna', exact: true });

  await tabTo(page, box, 'Tab');
  await page.keyboard.press('PageDown');
  await expect.poll(function read(): Promise<number> {
    return box.evaluate(function find(element: Element): number {
      return element.scrollTop;
    });
  }).toBeGreaterThan(0);
});

test('pressing Edit on a long card keeps the place that was read', async function run({ page }): Promise<void> {
  await addLongCard(page, ['Appearance', 'Personality', 'Goal', 'Secret']);

  const heading = page.getByRole('main').getByRole('heading', { level: 2, name: 'Goal', exact: true });

  await heading.evaluate(function centre(element: HTMLElement): void {
    element.scrollIntoView({ block: 'center' });
  });

  const before = await placeOf(heading);

  await startWriting(page);

  for (const text of ['Appearance', 'Personality', 'Goal', 'Secret']) {
    await expect(findText(page, text)).toHaveAttribute('contenteditable', 'true');
  }

  // The fields add some height above the heading, but never the height of the texts that were shrunk while the editor came.
  const after = await placeOf(findHeadings(page).nth(2));

  expect(Math.abs(after.top - before.top)).toBeLessThan(before.height);
});

test('a text that is empty but for the mark of a list has no hint', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');
  await expect(page.getByText('Write here…')).toHaveCount(4);

  await findText(page, 'Appearance').click();
  await findTool(page, 'List').click();
  await expect(page.getByText('Write here…')).toHaveCount(3);
});

test('a paste past the longest text is refused with a notice, and the text stays as it was', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');
  await findText(page, 'Appearance').click();
  await page.keyboard.type('Grey eyes');
  await untilKept(page);

  await pasteInto(findText(page, 'Appearance'), 'a'.repeat(LONGEST_TEXT + 1));
  await expect(page.getByRole('region', { name: 'Notices' }).getByText('A text cannot be longer than 100,000 characters')).toBeVisible();
  await expect(findText(page, 'Appearance')).toHaveText('Grey eyes');
});

test('a table that is copied from a page keeps its words apart, and what cannot be held is words', async function run({ page }): Promise<void> {
  await addCard(page, 'Anna');
  await findText(page, 'Appearance').click();
  await pasteInto(findText(page, 'Appearance'), '<table><caption>Names</caption><tr><td>Anna</td><td><b>tall</b></td></tr><tr><td>Mark</td><td>calm</td></tr><tr><td><p>Lena</p><p>Rose</p></td><td><p>kind</p></td></tr></table><h2>Later</h2><a href="https://example.com">a link</a>', 'text/html');
  await untilKept(page);
  await page.reload();
  await expect(findText(page, 'Appearance').locator('p')).toHaveText(['Names', 'Anna tall', 'Mark calm', 'Lena Rose kind', 'Later', 'a link']);
  await expect(findText(page, 'Appearance').locator('strong')).toHaveText('tall');
  await expect(findText(page, 'Appearance').locator('a, table, h2')).toHaveCount(0);
});

// Every text of the card stands in its place with its signs made: as bold, slanted words and as lists.
async function expectFormatted(page: Page): Promise<void> {
  await expect(findRead(page, 'Appearance').locator('strong')).toHaveText('strong');
  await expect(findRead(page, 'Appearance').locator('em')).toHaveText('slanted');
  await expect(findRead(page, 'Appearance').locator('ol > li')).toHaveText(['first', 'second']);
  await expect(findRead(page, 'Personality').locator('strong')).toHaveText('keyed strong');
  await expect(findRead(page, 'Personality').locator('em')).toHaveText('keyed slanted');
  await expect(findRead(page, 'Personality').locator('ul > li')).toHaveText(['apple', 'pear']);
  await expect(findRead(page, 'Goal').locator('ul > li')).toHaveText(['to sail', 'to return']);
  await expect(findRead(page, 'Secret').locator('ol > li')).toHaveText(['one', 'two']);
}

async function expectRead(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: 'Anna' })).toBeVisible();
  await expect(findReadSummary(page, 'The keeper of the lighthouse')).toBeVisible();
  await expect(findRead(page, 'Appearance')).toContainText('Grey eyes');
}

// Adds a card with a long text under each of the headings, and ends on it, read.
async function addLongCard(page: Page, headings: string[]): Promise<void> {
  await addCard(page, 'Anna');

  for (const heading of headings) {
    await findText(page, heading).click();
    await pasteInto(findText(page, heading), LONG_WORDS);
  }

  await untilKept(page);
  await stopWriting(page);
}

// Where a heading stands in the box that scrolls it: its distance from the top of the box, and the height of the box.
async function placeOf(heading: Locator): Promise<{ top: number; height: number }> {
  return heading.evaluate(function measure(element: HTMLElement): { top: number; height: number } {
    let box: HTMLElement | null = element.parentElement;

    while (box !== null && getComputedStyle(box).overflowY !== 'auto') {
      box = box.parentElement;
    }

    if (box === null)
      throw new Error('The heading is in no scrolling box');

    return { top: element.getBoundingClientRect().top - box.getBoundingClientRect().top, height: box.clientHeight };
  });
}

// Hands the words to the field as a paste does, which is no typing and so makes no list of a dash.
async function pasteInto(field: Locator, words: string, kind: string = 'text/plain'): Promise<void> {
  await field.evaluate(function paste(element: HTMLElement, pasted: { words: string; kind: string }): void {
    const data = new DataTransfer();

    data.setData(pasted.kind, pasted.words);
    element.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }, { words, kind });
}

// Presses the key until the focus is on the target, which it has to reach within the page.
async function tabTo(page: Page, target: Locator, key: string): Promise<void> {
  for (let pressed: number = 0; pressed < MOST_TABS; pressed += 1) {
    const there: boolean = await target.evaluate(function isFocused(element: Element): boolean {
      return element === document.activeElement;
    });

    if (there)
      return;

    await page.keyboard.press(key);
  }

  await expect(target).toBeFocused();
}

// Whether one of the scripts brings the editor, which names the class of its field in its own code.
async function holdEditor(page: Page, scripts: Set<string>): Promise<boolean> {
  for (const address of scripts) {
    const answer = await page.request.get(address);

    if ((await answer.text()).includes('ProseMirror'))
      return true;
  }

  return false;
}

// Where the browser gives no way to read the clipboard, whatever is handed to it is kept for the test to read.
function keepCopied(): void {
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: function keep(words: string): Promise<void> {
        (window as unknown as { copied: string }).copied = words;

        return Promise.resolve();
      },
    },
  });
}
