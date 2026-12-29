import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { ageBook, findSection, readChanged } from '../../tools/book-tools.ts';
import { refusal } from '../../tools/refusal.ts';
import type { Side } from '../books/order.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from './authors.ts';
import { addBook, readBook } from './books.ts';
import { addCard, addText, listCards, listCardsWithExcerpts, moveCard, readCard } from './cards.ts';
import { changeCard } from './change-card.ts';
import { MissingBook } from './missing-book.ts';
import { MissingCard } from './missing-card.ts';
import { MissingSection } from './missing-section.ts';
import { changeSection, moveSection, orderSections, readSection } from './sections.ts';
import { UnusableValue } from './unusable-value.ts';

const MALFORMED: unknown[] = ['not an identifier', '', undefined, null, 5, {}];

describe('cards', function () {
  let database: Database;
  let anna: string;
  let book: string;
  let characters: string;
  let plot: string;
  let terms: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    anna = await enter();
    book = (await addBook(database, anna, 'The Glass Harbour')).id;
    characters = await findSection(database, book, 'Characters');
    plot = await findSection(database, book, 'Plot');
    terms = await findSection(database, book, 'Terms');
  });

  async function enter(): Promise<string> {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    return author.id;
  }

  // Adds a card with the name, last by hand.
  async function create(section: string, name: string): Promise<string> {
    const id: string = await addCard(database, anna, book, section);

    await changeCard(database, anna, book, id, { name });

    return id;
  }

  async function names(section: string): Promise<string[]> {
    return (await listCards(database, anna, book, section)).map(function pick({ name }): string {
      return name;
    });
  }

  it('are added last by hand, without a name, with an empty text for each heading of their section', async function () {
    const first: string = await addCard(database, anna, book, characters);
    const second: string = await addCard(database, anna, book, characters);

    expect(await listCards(database, anna, book, characters)).toEqual([
      { id: first, name: '', summary: '' },
      { id: second, name: '', summary: '' },
    ]);
    expect(await listCardsWithExcerpts(database, anna, book, characters)).toEqual([
      { id: first, name: '', summary: '', excerpt: '' },
      { id: second, name: '', summary: '', excerpt: '' },
    ]);
    expect(await readCard(database, anna, book, first)).toEqual({
      id: first,
      section: characters,
      name: '',
      summary: '',
      revision: 1,
      texts: [
        { id: expect.any(String) as string, name: 'Appearance', body: '' },
        { id: expect.any(String) as string, name: 'Personality', body: '' },
        { id: expect.any(String) as string, name: 'Goal', body: '' },
        { id: expect.any(String) as string, name: 'Secret', body: '' },
      ],
    });
  });

  it('start with the headings the section has now, and not with those it had', async function () {
    await changeSection(database, anna, book, terms, { headings: ['Origin', 'Use'] });

    const old: string = await addCard(database, anna, book, terms);

    await changeSection(database, anna, book, terms, { headings: [] });

    const bare: string = await addCard(database, anna, book, terms);

    expect((await readCard(database, anna, book, old)).texts).toMatchObject([{ name: 'Origin' }, { name: 'Use' }]);
    expect((await readCard(database, anna, book, bare)).texts).toEqual([]);
  });

  it('keep the headings of the cards that exist when the section changes them', async function () {
    const card: string = await addCard(database, anna, book, terms);

    await changeSection(database, anna, book, terms, { headings: ['Origin'] });

    expect((await readCard(database, anna, book, card)).texts).toMatchObject([{ name: 'Description' }]);
  });

  it('are counted by their section', async function () {
    await addCard(database, anna, book, terms);
    await addCard(database, anna, book, terms);

    expect(await readSection(database, anna, book, terms)).toMatchObject({ cards: 2 });
    expect(await readSection(database, anna, book, plot)).toMatchObject({ cards: 0 });
  });

  it('make the book changed when one is added', async function () {
    const before: Date = await ageBook(database, book);

    await addCard(database, anna, book, terms);

    expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());
  });

  it('are listed by hand whatever the order of their section, which the page applies', async function () {
    await create(terms, 'Mooring');
    await create(terms, 'Anchor');
    await create(terms, 'Quay');
    await changeSection(database, anna, book, terms, { order: 'name' });

    expect(await names(terms)).toEqual(['Mooring', 'Anchor', 'Quay']);

    await changeSection(database, anna, book, terms, { order: 'backwards' });

    expect(await names(terms)).toEqual(['Mooring', 'Anchor', 'Quay']);
  });

  it('show the raw beginning of the first text that is not removed and has words, up to 600 characters', async function () {
    const card: string = await addCard(database, anna, book, characters);
    const { texts } = await readCard(database, anna, book, card);
    const [appearance, personality, goal] = texts;

    await changeCard(database, anna, book, card, { texts: [
      { id: appearance?.id as string, body: '# Tall\n\n**Pale**', removed: true },
      { id: personality?.id as string, body: ' \n\t ' },
      { id: goal?.id as string, body: `  ${'ab'.repeat(400)}` },
    ] });

    const [slip] = await listCardsWithExcerpts(database, anna, book, characters);

    expect(slip?.excerpt).toBe(`  ${'ab'.repeat(400)}`.slice(0, 600));
    expect(slip?.excerpt).toHaveLength(600);
  });

  it('show an empty excerpt when no text has words', async function () {
    const card: string = await addCard(database, anna, book, characters);
    const [first] = (await readCard(database, anna, book, card)).texts;

    await changeCard(database, anna, book, card, { texts: [{ id: first?.id as string, body: '   ' }] });

    expect((await listCardsWithExcerpts(database, anna, book, characters))[0]?.excerpt).toBe('');
  });

  it('do not show their removed texts when read', async function () {
    const card: string = await addCard(database, anna, book, terms);
    const [description] = (await readCard(database, anna, book, card)).texts;

    await changeCard(database, anna, book, card, { texts: [{ id: description?.id as string, removed: true }] });

    expect((await readCard(database, anna, book, card)).texts).toEqual([]);
  });

  it('answer a card of another book or author, a missing one and a malformed identifier all the same', async function () {
    const boris: string = await enter();
    const other: string = (await addBook(database, boris, 'Winter Post')).id;
    const foreign: string = await addCard(database, boris, other, (await readBook(database, boris, other)).sections[2]?.id as string);
    const own: string = await addCard(database, anna, book, terms);
    const sibling: string = (await addBook(database, anna, 'Harbour Lights')).id;
    const attempts = [
      function read(card: string): Promise<unknown> {
        return readCard(database, anna, book, card);
      },
      function change(card: string): Promise<unknown> {
        return changeCard(database, anna, book, card, { name: 'Anna' });
      },
      function add(card: string): Promise<unknown> {
        return addText(database, anna, book, card);
      },
      function move(card: string): Promise<unknown> {
        return moveCard(database, anna, book, card, own, 'before');
      },
      function moveBeside(card: string): Promise<unknown> {
        return moveCard(database, anna, book, own, card, 'after');
      },
      function inAnotherBook(): Promise<unknown> {
        return readCard(database, anna, sibling, own);
      },
    ];

    for (const attempt of attempts) {
      const answer = await refusal(attempt(foreign));

      expect(answer).toBeInstanceOf(MissingCard);
      expect(answer).toHaveProperty('message', 'There is no such card in this book');
      expect(await refusal(attempt(randomUUID()))).toEqual(answer);

      for (const card of MALFORMED) {
        expect(await refusal(attempt(card as string))).toEqual(answer);
      }
    }

    expect(await names(terms)).toEqual(['']);
  });

  it('answer a book of another author, a missing one and a malformed identifier all the same, whatever is done to its cards', async function () {
    const boris: string = await enter();
    const card: string = await addCard(database, anna, book, terms);
    const attempts = [
      function list(author: string, within: string): Promise<unknown> {
        return listCards(database, author, within, terms);
      },
      function listWithExcerpts(author: string, within: string): Promise<unknown> {
        return listCardsWithExcerpts(database, author, within, terms);
      },
      function read(author: string, within: string): Promise<unknown> {
        return readCard(database, author, within, card);
      },
      function add(author: string, within: string): Promise<unknown> {
        return addCard(database, author, within, terms);
      },
      function change(author: string, within: string): Promise<unknown> {
        return changeCard(database, author, within, card, { name: 'Anna' });
      },
      function addTo(author: string, within: string): Promise<unknown> {
        return addText(database, author, within, card);
      },
      function move(author: string, within: string): Promise<unknown> {
        return moveCard(database, author, within, card, card, 'before');
      },
    ];

    for (const attempt of attempts) {
      const foreign = await refusal(attempt(boris, book));

      expect(foreign).toBeInstanceOf(MissingBook);
      expect(await refusal(attempt(boris, randomUUID()))).toEqual(foreign);

      for (const within of MALFORMED) {
        expect(await refusal(attempt(anna, within as string))).toEqual(foreign);
      }
    }

    expect(await names(terms)).toEqual(['']);
  });

  it('are not added to a section of another book or one that is not there', async function () {
    const other: string = (await addBook(database, anna, 'Winter Post')).id;
    const foreign: string = await findSection(database, other, 'Terms');

    for (const section of [foreign, randomUUID(), ...MALFORMED]) {
      expect(await refusal(addCard(database, anna, book, section as string))).toBeInstanceOf(MissingSection);
      expect(await refusal(listCards(database, anna, book, section as string))).toBeInstanceOf(MissingSection);
      expect(await refusal(listCardsWithExcerpts(database, anna, book, section as string))).toBeInstanceOf(MissingSection);
    }

    expect(await readSection(database, anna, other, foreign)).toMatchObject({ cards: 0 });
  });

  it('are given places of their own when added at the same time', async function () {
    await Promise.all(Array.from({ length: 8 }, function add(): Promise<string> {
      return addCard(database, anna, book, terms);
    }));

    const places = await database.selectFrom('cards').select('position').where('section', '=', terms).execute();

    expect(new Set(places.map(function place({ position }): number {
      return position;
    })).size).toBe(8);
  });

  it('get a text added at the end, which makes the revision of the card grow', async function () {
    const card: string = await addCard(database, anna, book, terms);
    const text: string = await addText(database, anna, book, card);
    const read = await readCard(database, anna, book, card);

    expect(read.revision).toBe(2);
    expect(read.texts).toEqual([
      { id: expect.any(String) as string, name: 'Description', body: '' },
      { id: text, name: '', body: '' },
    ]);
  });

  it('are given a text at the end also when the last one was removed', async function () {
    const card: string = await addCard(database, anna, book, terms);
    const [first] = (await readCard(database, anna, book, card)).texts;
    const second: string = await addText(database, anna, book, card);

    await changeCard(database, anna, book, card, { texts: [{ id: second, removed: true }] });

    const third: string = await addText(database, anna, book, card);

    expect((await readCard(database, anna, book, card)).texts.map(function pick({ id }): string {
      return id;
    })).toEqual([first?.id, third]);
  });

  it('hold at most a hundred texts that are not removed', async function () {
    const card: string = await addCard(database, anna, book, terms);

    for (let number: number = 2; number <= 100; number++) {
      await addText(database, anna, book, card);
    }

    const before: Date = await ageBook(database, book);
    const answer = await refusal(addText(database, anna, book, card));

    expect(answer).toBeInstanceOf(UnusableValue);
    expect(answer).toHaveProperty('message', 'A card can hold at most 100 texts');
    expect(await readChanged(database, book)).toEqual(before);
    expect((await readCard(database, anna, book, card)).texts).toHaveLength(100);

    const [first] = (await readCard(database, anna, book, card)).texts;

    await changeCard(database, anna, book, card, { texts: [{ id: first?.id as string, removed: true }] });
    await addText(database, anna, book, card);

    expect((await readCard(database, anna, book, card)).texts).toHaveLength(100);
  });

  it.each([
    ['c', 'before', 'a', ['c', 'a', 'b']],
    ['a', 'after', 'c', ['b', 'c', 'a']],
    ['a', 'after', 'b', ['b', 'a', 'c']],
    ['c', 'before', 'b', ['a', 'c', 'b']],
    ['b', 'after', 'a', ['a', 'b', 'c']],
  ] as const)('are moved so that %s comes %s %s', async function (card: string, side: Side, neighbour: string, expected: readonly string[]) {
    const ids: Record<string, string> = { a: await create(terms, 'a'), b: await create(terms, 'b'), c: await create(terms, 'c') };

    await moveCard(database, anna, book, ids[card] as string, ids[neighbour] as string, side);

    expect(await names(terms)).toEqual(expected);
  });

  it('are left as they are when moved beside themselves', async function () {
    const card: string = await create(terms, 'a');

    await create(terms, 'b');
    await moveCard(database, anna, book, card, card, 'after');

    expect(await names(terms)).toEqual(['a', 'b']);
  });

  it('are moved from the order they are seen in when their section is shown by name, and then it goes by hand', async function () {
    await create(terms, 'Mooring');
    const anchor: string = await create(terms, 'Anchor');
    const quay: string = await create(terms, 'Quay');

    await changeSection(database, anna, book, terms, { order: 'name' });
    await moveCard(database, anna, book, quay, anchor, 'before');

    expect(await readSection(database, anna, book, terms)).toMatchObject({ order: 'hand' });
    expect(await names(terms)).toEqual(['Quay', 'Anchor', 'Mooring']);
  });

  it('are not moved beside a card of another section', async function () {
    const card: string = await create(terms, 'Anchor');
    const stranger: string = await create(characters, 'Anna');
    const before: Date = await ageBook(database, book);

    expect(await refusal(moveCard(database, anna, book, card, stranger, 'before'))).toBeInstanceOf(MissingCard);
    expect(await refusal(moveCard(database, anna, book, stranger, card, 'before'))).toBeInstanceOf(MissingCard);
    expect(await names(terms)).toEqual(['Anchor']);
    expect(await readChanged(database, book)).toEqual(before);
  });

  it.each(['above', '', undefined, null, 5, {}])('are not moved to a side that is neither before nor after: %j', async function (side: unknown) {
    const card: string = await create(terms, 'Anchor');

    await expect(moveCard(database, anna, book, card, card, side as Side)).rejects.toThrow('The side has to be one of: before, after');
  });

  it('keep every move when two are made at the same time', async function () {
    const a: string = await create(terms, 'a');
    const b: string = await create(terms, 'b');
    const c: string = await create(terms, 'c');

    await Promise.all([moveCard(database, anna, book, a, c, 'after'), moveCard(database, anna, book, b, c, 'after')]);

    expect([['c', 'b', 'a'], ['c', 'a', 'b']]).toContainEqual(await names(terms));
  });

  it('make the book changed when one is moved', async function () {
    const a: string = await create(terms, 'a');
    const b: string = await create(terms, 'b');
    const before: Date = await ageBook(database, book);

    await moveCard(database, anna, book, a, b, 'after');

    expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());
  });

  it('make the sections shown by the number of their cards, the fullest first, equal ones by hand', async function () {
    await addCard(database, anna, book, terms);
    await addCard(database, anna, book, terms);
    await addCard(database, anna, book, plot);
    await orderSections(database, anna, book, 'count');

    const shown = async function shown(): Promise<string[]> {
      return (await readBook(database, anna, book)).sections.map(function pick({ name }): string {
        return name;
      });
    };

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'count' });
    expect(await shown()).toEqual(['Terms', 'Plot', 'Characters', 'Notes']);

    await moveSection(database, anna, book, await findSection(database, book, 'Notes'), await findSection(database, book, 'Terms'), 'before');

    expect(await shown()).toEqual(['Notes', 'Terms', 'Plot', 'Characters']);
  });

  it('keep sections ordered by count when moved from that order', async function () {
    await addCard(database, anna, book, terms);
    await orderSections(database, anna, book, 'count');
    await moveSection(database, anna, book, characters, terms, 'before');

    expect((await readBook(database, anna, book)).sections.map(function pick({ name }): string {
      return name;
    })).toEqual(['Characters', 'Terms', 'Plot', 'Notes']);
  });
});
