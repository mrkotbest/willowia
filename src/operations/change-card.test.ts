import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { ageBook, readChanged } from '../../tools/book-tools.ts';
import { refusal } from '../../tools/refusal.ts';
import type { CardChange } from '../books/card.ts';
import { fingerprint } from '../books/text.ts';
import type { Splice } from '../books/text.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from './authors.ts';
import { addBook, readBook } from './books.ts';
import { addCard, readCard } from './cards.ts';
import { changeCard } from './change-card.ts';
import { MissingText } from './missing-text.ts';
import { Refusal } from './refusal.ts';
import { StaleText } from './stale-text.ts';
import { UnusableValue } from './unusable-value.ts';

// What a splice is made for when the text holds "Tall", and when it holds nothing.
const TALL: number = fingerprint('Tall');
const NOTHING: number = fingerprint('');

describe('the changes of a card', function () {
  let database: Database;
  let anna: string;
  let book: string;
  let card: string;
  let appearance: string;
  let personality: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    anna = author.id;

    const opened = await addBook(database, anna, 'The Glass Harbour');

    book = opened.id;

    const [characters] = (await readBook(database, anna, book)).sections;

    card = await addCard(database, anna, book, characters?.id as string);

    const [first, second] = (await readCard(database, anna, book, card)).texts;

    appearance = first?.id as string;
    personality = second?.id as string;
  });

  async function read() {
    return readCard(database, anna, book, card);
  }

  async function body(id: string): Promise<string | undefined> {
    return (await read()).texts.find(function matches(text): boolean {
      return text.id === id;
    })?.body;
  }

  it('give the name and the summary on one line, empty ones too, and the revision after the change', async function () {
    expect(await changeCard(database, anna, book, card, { name: '  Anna\tBerg\n', summary: 'A \r\n keeper of the light' })).toBe(2);
    expect(await read()).toMatchObject({ name: 'Anna Berg', summary: 'A keeper of the light', revision: 2 });
    expect(await changeCard(database, anna, book, card, { name: '', summary: '' })).toBe(3);
    expect(await read()).toMatchObject({ name: '', summary: '', revision: 3 });
  });

  it('change only the parts that are named', async function () {
    await changeCard(database, anna, book, card, { name: 'Anna', summary: 'Keeper' });
    await changeCard(database, anna, book, card, { summary: 'Sailor' });

    expect(await read()).toMatchObject({ name: 'Anna', summary: 'Sailor' });
  });

  it('write nothing, and give the revision the card has, when nothing is named or nothing differs', async function () {
    await changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: 'Tall' }] });

    const before: Date = await ageBook(database, book);
    const same: CardChange[] = [
      {},
      { name: 'Anna' },
      { name: ' Anna ', summary: '' },
      { texts: [] },
      { texts: [{ id: appearance }] },
      { texts: [{ id: appearance, name: 'Appearance', body: 'Tall', removed: false }] },
      { texts: [{ id: appearance, body: { over: [TALL], from: 1, rest: 3, words: '' } }] },
      { unknown: 5 } as CardChange,
    ];

    for (const change of same) {
      expect(await changeCard(database, anna, book, card, change)).toBe(2);
    }

    expect(await readChanged(database, book)).toEqual(before);
    expect((await read()).revision).toBe(2);
  });

  it('make the book changed', async function () {
    const before: Date = await ageBook(database, book);

    await changeCard(database, anna, book, card, { name: 'Anna' });

    expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());
  });

  it('write the heading and the words of a text on their own, giving the revision of the card to both', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });
    await changeCard(database, anna, book, card, { texts: [{ id: personality, name: '  Nature\n' }] });

    const { texts, revision } = await read();

    expect(revision).toBe(3);
    expect(texts[0]).toMatchObject({ name: 'Appearance', body: 'Tall' });
    expect(texts[1]).toMatchObject({ name: 'Nature', body: '' });
  });

  it('keep the words of several texts written in one change, and unknown keys out of them', async function () {
    const revision: number = await changeCard(database, anna, book, card, { name: 'Anna', color: 'red', texts: [
      { id: appearance, body: 'Tall', color: 'red' },
      { id: personality, body: 'Calm' },
    ] } as CardChange);

    expect(revision).toBe(2);
    expect(await body(appearance)).toBe('Tall');
    expect(await body(personality)).toBe('Calm');
  });

  it('take words that replace some of the words of a text when they are made for the words it holds', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall and pale' }] });

    expect(await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [fingerprint('Tall and pale')], from: 5, rest: 5, words: 'dark' } }] })).toBe(3);
    expect(await body(appearance)).toBe('Tall dark pale');
  });

  it('take a splice that adds words at the end, at the beginning, or leaves a hole', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'ab' }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [fingerprint('ab')], from: 2, rest: 0, words: 'cd' } }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [fingerprint('abcd')], from: 0, rest: 4, words: '>' } }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [fingerprint('>abcd')], from: 1, rest: 2, words: '' } }] });

    expect(await body(appearance)).toBe('>cd');
  });

  it('refuse words made for other words than those that are there, and keep the text as it is', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });

    const before: Date = await ageBook(database, book);

    for (const over of [[fingerprint('Tal'), fingerprint('tall')], [fingerprint('')], [0], [-1], []]) {
      expect(await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: { over, from: 0, rest: 3, words: 'S' } }] }))).toBeInstanceOf(StaleText);
    }

    expect(await body(appearance)).toBe('Tall');
    expect(await read()).toMatchObject({ name: '', revision: 2 });
    expect(await readChanged(database, book)).toEqual(before);
  });

  // After a message without an answer the page does not know which of its words are there.
  it('take one splice over whichever of several words are there', async function () {
    const words: Splice = { over: [fingerprint('Tall'), fingerprint('Tall and pale')], from: 4, rest: 0, words: ' man' };

    for (const before of ['Tall', 'Tall and pale']) {
      await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: before }] });
      await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }] });
      expect(await body(appearance)).toBe('Tall man');
    }
  });

  it('name every text that holds other words than a splice was made for', async function () {
    const words: Splice = { over: [7], from: 0, rest: 0, words: 'x' };
    const answer = await refusal(changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }, { id: personality, body: words }] }));

    expect(answer).toBeInstanceOf(StaleText);
    expect((answer as StaleText).texts).toEqual([appearance, personality]);
  });

  it('take words again that were made for words which went away and came back', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Short' }] });

    const words: Splice = { over: [TALL], from: 4, rest: 0, words: '!' };

    expect(await refusal(changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }] }))).toBeInstanceOf(StaleText);

    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }] });

    expect(await body(appearance)).toBe('Tall!');
  });

  it('take a splice made for the words an earlier part of the same change has made', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'ab' }] });
    await changeCard(database, anna, book, card, { texts: [
      { id: appearance, body: { over: [fingerprint('ab')], from: 2, rest: 0, words: 'cd' } },
      { id: appearance, body: { over: [fingerprint('abcd')], from: 0, rest: 4, words: '>' } },
    ] });

    expect(await body(appearance)).toBe('>abcd');
  });

  it('refuse a splice made for the words a text held before an earlier part of the same change', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'ab' }] });

    const answer = await refusal(changeCard(database, anna, book, card, { texts: [
      { id: appearance, body: { over: [fingerprint('ab')], from: 2, rest: 0, words: 'cd' } },
      { id: appearance, body: { over: [fingerprint('ab')], from: 0, rest: 2, words: '>' } },
    ] }));

    expect(answer).toBeInstanceOf(StaleText);
    expect(await body(appearance)).toBe('ab');
  });

  it.each([
    [{ over: [TALL], from: -1, rest: 0, words: 'x' }],
    [{ over: [TALL], from: 0, rest: -1, words: 'x' }],
    [{ over: [TALL], from: 2, rest: 3, words: 'x' }],
    [{ over: [TALL], from: 0.5, rest: 1, words: 'x' }],
    [{ over: [TALL], from: 0, rest: 1, words: 5 }],
    [{ over: [String(TALL)], from: 0, rest: 0, words: 'x' }],
    [{ over: TALL, from: 0, rest: 0, words: 'x' }],
    [{ over: [TALL], from: null, rest: 0, words: 'x' }],
    [{ over: [TALL], from: 0, rest: 0 }],
    [{}],
    [[]],
    [null],
    [5],
    [true],
  ])('refuse a body that is neither words nor words in the place of others: %j', async function (given: unknown) {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });

    const answer = await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: given as string }] }));

    expect(answer).toBeInstanceOf(UnusableValue);
    expect(await read()).toMatchObject({ name: '', revision: 2 });
    expect(await body(appearance)).toBe('Tall');
  });

  it.each([
    ['too long', 'x'.repeat(100_001)],
    ['with line ends other than \\n', 'one\r\ntwo'],
    ['with a sign without a shape', 'one\0two'],
    ['with a bell', 'one\u0007two'],
    ['nested too deeply', '> '.repeat(21)],
  ])('refuse words %s', async function (_: string, words: string) {
    const before: Date = await ageBook(database, book);
    const answer = await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: words }] }));

    expect(answer).toBeInstanceOf(UnusableValue);
    expect(await read()).toMatchObject({ name: '', revision: 1 });
    expect(await readChanged(database, book)).toEqual(before);
  });

  it('keep a text of exactly the longest size, and tabs and line breaks in it', async function () {
    const words: string = `a\n\tb${'x'.repeat(99_996)}`;

    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }] });

    expect(await body(appearance)).toBe(words);
  });

  it.each([
    ['takes words that nest too deeply', { over: [NOTHING], from: 0, rest: 0, words: '> '.repeat(21) }],
    ['makes more than the longest text', { over: [NOTHING], from: 0, rest: 0, words: 'x'.repeat(100_001) }],
    ['brings a line end that cannot be kept', { over: [NOTHING], from: 0, rest: 0, words: '\r' }],
  ])('refuse a splice that %s', async function (_: string, words: Splice) {
    expect(await refusal(changeCard(database, anna, book, card, { texts: [{ id: appearance, body: words }] }))).toBeInstanceOf(UnusableValue);
    expect(await body(appearance)).toBe('');
  });

  it.each([
    [{ name: 'x'.repeat(121) }],
    [{ summary: 'x'.repeat(201) }],
    [{ name: 5 }],
    [{ name: null }],
    [{ summary: {} }],
    [{ texts: 'Tall' }],
    [{ texts: null }],
    [{ texts: {} }],
    [{ texts: Array.from({ length: 101 }, function make(): object {
      return { id: randomUUID() };
    }) }],
    [{ texts: [5] }],
    [{ texts: [null] }],
    [{ texts: [[]] }],
    [{ texts: [{ id: 'APPEARANCE', name: 5 }] }],
    [null],
    [5],
    ['name'],
    [[]],
  ])('refuse a change a browser has made up: %j', async function (change: unknown) {
    const before: Date = await ageBook(database, book);
    const answer = await refusal(changeCard(database, anna, book, card, change as CardChange));

    expect(answer).toBeInstanceOf(Refusal);
    expect(answer).not.toBeInstanceOf(TypeError);
    expect(await read()).toMatchObject({ name: '', summary: '', revision: 1 });
    expect(await readChanged(database, book)).toEqual(before);
  });

  it.each([
    [{ name: 5 }],
    [{ name: 'x'.repeat(81) }],
    [{ body: 5 }],
    [{ removed: 'yes' }],
    [{ removed: null }],
    [{ removed: 1 }],
  ])('refuse a text that is made up: %j', async function (text: object) {
    const answer = await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, ...text }] }));

    expect(answer).toBeInstanceOf(UnusableValue);
    expect(await read()).toMatchObject({ name: '', revision: 1 });
  });

  it('accept a heading of the longest length', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, name: 'x'.repeat(80) }] });

    expect((await read()).texts[0]?.name).toHaveLength(80);
  });

  it.each([randomUUID(), 'not an identifier', '', undefined, null, 5, {}])('refuse a text that is not on this card, and write nothing: %j', async function (id: unknown) {
    const answer = await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: 'Tall' }, { id: id as string, body: 'x' }] }));

    expect(answer).toBeInstanceOf(MissingText);
    expect(answer).toHaveProperty('message', 'There is no such text on this card');
    expect(await read()).toMatchObject({ name: '', revision: 1 });
    expect(await body(appearance)).toBe('');
  });

  it('answer a text of another card of the same book as a missing one', async function () {
    const [first] = (await readBook(database, anna, book)).sections;
    const other: string = await addCard(database, anna, book, first?.id as string);
    const [foreign] = (await readCard(database, anna, book, other)).texts;

    expect(await refusal(changeCard(database, anna, book, card, { texts: [{ id: foreign?.id as string, body: 'x' }] }))).toBeInstanceOf(MissingText);
    expect((await readCard(database, anna, book, other)).texts[0]?.body).toBe('');
  });

  it('take an identifier in upper case as it is written in lower case', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance.toUpperCase(), body: 'Tall' }] });

    expect(await body(appearance)).toBe('Tall');
  });

  it('take a text named twice one after the other', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }, { id: appearance, name: 'Looks' }] });

    expect((await read()).texts[0]).toMatchObject({ name: 'Looks', body: 'Tall' });
  });

  it('take away a text and bring it back with its words and its place', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: true }] });

    expect((await read()).texts.map(function pick({ id }): string {
      return id;
    })).not.toContain(appearance);

    await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: false }] });

    const { texts } = await read();

    expect(texts[0]).toMatchObject({ id: appearance, name: 'Appearance', body: 'Tall' });
  });

  it('keep words that another window sends for a text that was removed', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: true }] });

    expect(await changeCard(database, anna, book, card, { texts: [{ id: appearance, name: 'Looks', body: 'Tall' }] })).toBe(3);

    await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: false }] });

    expect((await read()).texts[0]).toMatchObject({ name: 'Looks', body: 'Tall' });
  });

  it('write nothing for a text that is taken away twice', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: true }] });

    expect(await changeCard(database, anna, book, card, { texts: [{ id: appearance, removed: true }] })).toBe(2);
  });

  it('are written whole or not at all when something later in the change cannot be used', async function () {
    const before: Date = await ageBook(database, book);

    await refusal(changeCard(database, anna, book, card, { name: 'Anna', texts: [{ id: appearance, body: 'Tall' }, { id: personality, body: { over: [7], from: 0, rest: 0, words: 'x' } }] }));

    expect(await read()).toMatchObject({ name: '', revision: 1 });
    expect(await body(appearance)).toBe('');
    expect(await readChanged(database, book)).toEqual(before);
  });

  it('keep what two windows write at the same time in different parts, and give each a revision of its own', async function () {
    const revisions: number[] = await Promise.all([
      changeCard(database, anna, book, card, { name: 'Anna' }),
      changeCard(database, anna, book, card, { summary: 'Keeper' }),
      changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] }),
      changeCard(database, anna, book, card, { texts: [{ id: personality, body: 'Calm' }] }),
    ]);

    expect(revisions.toSorted()).toEqual([2, 3, 4, 5]);
    expect(await read()).toMatchObject({ name: 'Anna', summary: 'Keeper', revision: 5 });
    expect(await body(appearance)).toBe('Tall');
    expect(await body(personality)).toBe('Calm');
  });

  it('let only one of two splices made for the same words win', async function () {
    await changeCard(database, anna, book, card, { texts: [{ id: appearance, body: 'Tall' }] });

    const answers = await Promise.allSettled([
      changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [TALL], from: 0, rest: 4, words: 'A' } }] }),
      changeCard(database, anna, book, card, { texts: [{ id: appearance, body: { over: [TALL], from: 4, rest: 0, words: 'B' } }] }),
    ]);

    expect(answers.map(function pick({ status }): string {
      return status;
    }).toSorted()).toEqual(['fulfilled', 'rejected']);
    expect(['ATall', 'TallB']).toContain(await body(appearance));
  });
});
