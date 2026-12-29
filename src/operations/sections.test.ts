import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { ageBook, findSection, readChanged } from '../../tools/book-tools.ts';
import { refusal } from '../../tools/refusal.ts';
import type { Order, Side } from '../books/order.ts';
import type { Section } from '../books/section.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import type { Language } from '../settings/language.ts';
import { enterAuthor } from './authors.ts';
import { addBook, readBook } from './books.ts';
import { MissingBook } from './missing-book.ts';
import { MissingSection } from './missing-section.ts';
import { Refusal } from './refusal.ts';
import { addSection, changeSection, moveSection, orderSections, readSection } from './sections.ts';
import { UnusableName } from './unusable-name.ts';

const ICONS_MESSAGE: string = 'The icon has to be one of: people, route, dictionary, notes, places, things, shapes';
const LOOKS_MESSAGE: string = 'The look has to be one of: portraits, slips';
const BEGINNING: string[] = ['Characters', 'Plot', 'Terms', 'Notes'];
// What a browser may send in place of a name, an identifier or a choice.
const UNUSABLE_NAMES: unknown[] = ['', '   ', '\0', 'x'.repeat(121), undefined, null, 5, {}];
const MALFORMED: unknown[] = ['not an identifier', '', undefined, null, 5, {}];

describe('sections', function () {
  let database: Database;
  let anna: string;
  let book: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    anna = await enter();
    book = (await addBook(database, anna, 'The Glass Harbour')).id;
  });

  async function enter(): Promise<string> {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    return author.id;
  }

  async function shown(): Promise<string[]> {
    const { sections } = await readBook(database, anna, book);

    return sections.map(function name(section: Section): string {
      return section.name;
    });
  }

  it('are read with their name, mark, icon, look, order, headings and number of cards', async function () {
    const id: string = await findSection(database, book, 'Characters');

    expect(await readSection(database, anna, book, id)).toEqual({ id, name: 'Characters', mark: 'characters', icon: 'people', look: 'portraits', order: 'hand', headings: ['Appearance', 'Personality', 'Goal', 'Secret'], cards: 0 });
  });

  it('answer a section of another book, a missing one and a malformed identifier all the same', async function () {
    const other: string = (await addBook(database, anna, 'Winter Post')).id;
    const foreign: string = await findSection(database, other, 'Characters');
    const plot: string = await findSection(database, book, 'Plot');
    const attempts = [
      function read(section: string): Promise<unknown> {
        return readSection(database, anna, book, section);
      },
      function change(section: string): Promise<unknown> {
        return changeSection(database, anna, book, section, { name: 'Harbours' });
      },
      function move(section: string): Promise<unknown> {
        return moveSection(database, anna, book, section, plot, 'before');
      },
      function moveBeside(section: string): Promise<unknown> {
        return moveSection(database, anna, book, plot, section, 'after');
      },
    ];

    for (const attempt of attempts) {
      const answer = await refusal(attempt(foreign));

      expect(answer).toBeInstanceOf(MissingSection);
      expect(answer).toHaveProperty('message', 'There is no such section in this book');
      expect(await refusal(attempt(randomUUID()))).toEqual(answer);
      expect(await refusal(attempt([foreign] as unknown as string))).toEqual(answer);

      for (const section of MALFORMED) {
        expect(await refusal(attempt(section as string))).toEqual(answer);
      }
    }

    expect(await shown()).toEqual(BEGINNING);
  });

  it('answer a book of another author, a missing one and a malformed identifier all the same, whatever is done to its sections', async function () {
    const boris: string = await enter();
    const plot: string = await findSection(database, book, 'Plot');
    const terms: string = await findSection(database, book, 'Terms');
    const attempts = [
      function read(author: string, within: string): Promise<unknown> {
        return readSection(database, author, within, plot);
      },
      function add(author: string, within: string): Promise<unknown> {
        return addSection(database, author, within, 'Harbours');
      },
      function change(author: string, within: string): Promise<unknown> {
        return changeSection(database, author, within, plot, { icon: 'places' });
      },
      function move(author: string, within: string): Promise<unknown> {
        return moveSection(database, author, within, plot, terms, 'before');
      },
      function order(author: string, within: string): Promise<unknown> {
        return orderSections(database, author, within, 'name');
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

    expect(await shown()).toEqual(BEGINNING);
    expect(await readSection(database, anna, book, plot)).toMatchObject({ icon: 'route' });
  });

  it('are added last, by hand, with the icon of shapes, the look of slips and no mark', async function () {
    const added = await addSection(database, anna, book, 'Harbours');

    expect(added).toEqual({ id: expect.any(String) as string, name: 'Harbours', mark: null, icon: 'shapes', look: 'slips', order: 'hand', headings: ['Description'], cards: 0 });
    expect(await readSection(database, anna, book, added.id)).toEqual(added);
    expect(await shown()).toEqual([...BEGINNING, 'Harbours']);
  });

  it('are named on one line, whatever was pasted', async function () {
    expect(await addSection(database, anna, book, '  Old\t\r\nHarbours\0 ')).toMatchObject({ name: 'Old Harbours' });
  });

  it.each(UNUSABLE_NAMES)('are not added with a name that cannot be used', async function (name: unknown) {
    const before: Date = await ageBook(database, book);

    await expect(addSection(database, anna, book, name as string)).rejects.toBeInstanceOf(UnusableName);
    expect(await shown()).toEqual(BEGINNING);
    expect(await readChanged(database, book)).toEqual(before);
  });

  it('are added at the end of the order by hand also when the book is shown by a rule, which stays', async function () {
    await orderSections(database, anna, book, 'backwards');
    await addSection(database, anna, book, 'Harbours');

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'backwards' });
    expect(await shown()).toEqual(['Terms', 'Plot', 'Notes', 'Harbours', 'Characters']);

    await orderSections(database, anna, book, 'hand');

    expect(await shown()).toEqual([...BEGINNING, 'Harbours']);
  });

  it('are given places of their own when added at the same time', async function () {
    const adding: Promise<Section>[] = [];

    for (let number: number = 1; number <= 8; number++) {
      adding.push(addSection(database, anna, book, `Harbour ${number}`));
    }

    await Promise.all(adding);

    const places = await database.selectFrom('sections').select('position').where('book', '=', book).execute();

    expect(new Set(places.map(function place({ position }): number {
      return position;
    })).size).toBe(12);
  });

  it('change only what is named', async function () {
    const id: string = await findSection(database, book, 'Terms');

    await changeSection(database, anna, book, id, { name: ' Old\nWords ' });

    expect(await readSection(database, anna, book, id)).toEqual({ id, name: 'Old Words', mark: null, icon: 'dictionary', look: 'slips', order: 'hand', headings: ['Description'], cards: 0 });

    await changeSection(database, anna, book, id, { icon: 'places' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ name: 'Old Words', icon: 'places', look: 'slips' });

    await changeSection(database, anna, book, id, { look: 'portraits' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ name: 'Old Words', icon: 'places', look: 'portraits' });

    await changeSection(database, anna, book, id, { name: 'Words', icon: 'things', look: 'slips' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ name: 'Words', icon: 'things', look: 'slips' });

    await changeSection(database, anna, book, id, { name: undefined, icon: 'notes', look: undefined });

    expect(await readSection(database, anna, book, id)).toMatchObject({ name: 'Words', icon: 'notes', look: 'slips' });
  });

  it('keep the marks of Characters and Plot when these are renamed', async function () {
    await changeSection(database, anna, book, await findSection(database, book, 'Characters'), { name: 'People' });
    await changeSection(database, anna, book, await findSection(database, book, 'Plot'), { name: 'Story' });

    const { sections } = await readBook(database, anna, book);

    expect(sections[0]).toMatchObject({ name: 'People', mark: 'characters' });
    expect(sections[1]).toMatchObject({ name: 'Story', mark: 'plot' });
  });

  it('are left as they are by a change that names nothing', async function () {
    const before: Date = await ageBook(database, book);

    await changeSection(database, anna, book, await findSection(database, book, 'Terms'), {});

    expect(await shown()).toEqual(BEGINNING);
    expect(await readChanged(database, book)).toEqual(before);
  });

  it.each([
    [{ name: 'Harbours', icon: 'castle', look: 'portraits' }, ICONS_MESSAGE],
    [{ name: 'Harbours', icon: 'places', look: 'cards' }, LOOKS_MESSAGE],
    [{ name: 'Harbours', icon: null, look: 'portraits' }, ICONS_MESSAGE],
    [{ name: 'Harbours', icon: 'places', look: 5 }, LOOKS_MESSAGE],
    [{ icon: ['places'] }, ICONS_MESSAGE],
    [{ look: {} }, LOOKS_MESSAGE],
    [{ name: '', icon: 'places', look: 'portraits' }, 'A name has to be one to 120 characters long'],
    [{ name: 5, icon: 'places', look: 'portraits' }, 'A name has to be one to 120 characters long'],
  ])('are not changed at all when something in the change cannot be used: %j', async function (change: unknown, message: string) {
    const id: string = await findSection(database, book, 'Terms');
    const before: Date = await ageBook(database, book);

    const answer = await refusal(changeSection(database, anna, book, id, change as { name: string }));

    expect(answer).toBeInstanceOf(Refusal);
    expect(answer).toHaveProperty('message', expect.stringContaining(message) as string);
    expect(await readSection(database, anna, book, id)).toEqual({ id, name: 'Terms', mark: null, icon: 'dictionary', look: 'slips', order: 'hand', headings: ['Description'], cards: 0 });
    expect(await readChanged(database, book)).toEqual(before);
  });

  it('keep a name longer than a name can be now, and can still be given another icon and look', async function () {
    const id: string = await findSection(database, book, 'Terms');
    const long: string = 'x'.repeat(200);

    await database.updateTable('sections').set({ name: long }).where('id', '=', id).execute();
    await changeSection(database, anna, book, id, { icon: 'things', look: 'portraits' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ name: long, icon: 'things', look: 'portraits' });
    await expect(changeSection(database, anna, book, id, { name: long })).rejects.toBeInstanceOf(UnusableName);
  });

  it.each([
    ['Notes', 'before', 'Plot', ['Characters', 'Notes', 'Plot', 'Terms']],
    ['Characters', 'after', 'Terms', ['Plot', 'Terms', 'Characters', 'Notes']],
    ['Characters', 'after', 'Notes', ['Plot', 'Terms', 'Notes', 'Characters']],
    ['Notes', 'before', 'Characters', ['Notes', 'Characters', 'Plot', 'Terms']],
    ['Plot', 'before', 'Terms', BEGINNING],
    ['Terms', 'after', 'Plot', BEGINNING],
  ] as const)('are moved so that %s comes %s %s', async function (section: string, side: Side, neighbour: string, expected: readonly string[]) {
    await moveSection(database, anna, book, await findSection(database, book, section), await findSection(database, book, neighbour), side);

    expect(await shown()).toEqual(expected);
  });

  it('are left as they are when moved beside themselves', async function () {
    const plot: string = await findSection(database, book, 'Plot');

    await moveSection(database, anna, book, plot, plot, 'after');

    expect(await shown()).toEqual(BEGINNING);
  });

  it.each(['above', '', undefined, null, 5, {}, ['before']])('are not moved to a side that is neither before nor after: %j', async function (side: unknown) {
    const before: Date = await ageBook(database, book);

    await expect(moveSection(database, anna, book, await findSection(database, book, 'Notes'), await findSection(database, book, 'Plot'), side as Side)).rejects.toThrow('The side has to be one of: before, after');
    expect(await shown()).toEqual(BEGINNING);
    expect(await readChanged(database, book)).toEqual(before);
  });

  it.each([
    ['name', 'Terms', 'before', 'Notes', ['Characters', 'Terms', 'Notes', 'Plot']],
    ['backwards', 'Characters', 'before', 'Terms', ['Characters', 'Terms', 'Plot', 'Notes']],
  ] as const)('are moved from the order they are seen in when the book is shown by name, %s, and then it goes by hand', async function (order: Order, section: string, side: Side, neighbour: string, expected: readonly string[]) {
    await orderSections(database, anna, book, order);
    await moveSection(database, anna, book, await findSection(database, book, section), await findSection(database, book, neighbour), side);

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'hand' });
    expect(await shown()).toEqual(expected);
  });

  it('are shown by name, by name backwards, or by hand as they were left', async function () {
    await addSection(database, anna, book, 'Harbours');
    await orderSections(database, anna, book, 'name');

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'name' });
    expect(await shown()).toEqual(['Characters', 'Harbours', 'Notes', 'Plot', 'Terms']);

    await orderSections(database, anna, book, 'backwards');

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'backwards' });
    expect(await shown()).toEqual(['Terms', 'Plot', 'Notes', 'Harbours', 'Characters']);

    await orderSections(database, anna, book, 'hand');

    expect(await readBook(database, anna, book)).toMatchObject({ order: 'hand' });
    expect(await shown()).toEqual([...BEGINNING, 'Harbours']);
  });

  it.each(['alphabet', '', undefined, null, 5, {}, ['name']])('are not ordered by what is not one of the four rules: %j', async function (order: unknown) {
    await orderSections(database, anna, book, 'name');
    await expect(orderSections(database, anna, book, order as Order)).rejects.toThrow('The order has to be one of: hand, name, backwards, count');
    expect(await readBook(database, anna, book)).toMatchObject({ order: 'name' });
  });

  it('are not mixed up with the sections of another book of the same author', async function () {
    const other: string = (await addBook(database, anna, 'Winter Post')).id;

    await moveSection(database, anna, book, await findSection(database, book, 'Notes'), await findSection(database, book, 'Characters'), 'before');
    await orderSections(database, anna, book, 'backwards');

    expect(await readBook(database, anna, other)).toMatchObject({ order: 'hand', sections: [{ name: 'Characters' }, { name: 'Plot' }, { name: 'Terms' }, { name: 'Notes' }] });
  });

  it.each([
    ['added', function add(): Promise<unknown> {
      return addSection(database, anna, book, 'Harbours');
    }],
    ['changed', async function change(): Promise<unknown> {
      return changeSection(database, anna, book, await findSection(database, book, 'Plot'), { icon: 'places' });
    }],
    ['moved', async function move(): Promise<unknown> {
      return moveSection(database, anna, book, await findSection(database, book, 'Notes'), await findSection(database, book, 'Plot'), 'before');
    }],
    ['ordered', function order(): Promise<unknown> {
      return orderSections(database, anna, book, 'name');
    }],
  ])('make the book changed when a section is %s', async function (_: string, work: () => Promise<unknown>) {
    const before: Date = await ageBook(database, book);

    await work();

    expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());
  });

  it('keep every move when two are made at the same time', async function () {
    const characters: string = await findSection(database, book, 'Characters');
    const plot: string = await findSection(database, book, 'Plot');
    const notes: string = await findSection(database, book, 'Notes');

    await Promise.all([
      moveSection(database, anna, book, characters, notes, 'after'),
      moveSection(database, anna, book, plot, notes, 'after'),
    ]);

    // Either went first; none was lost, as it would be if both started from the order they found.
    expect([['Terms', 'Notes', 'Plot', 'Characters'], ['Terms', 'Notes', 'Characters', 'Plot']]).toContainEqual(await shown());
  });

  it('keep a section added while another is moved, whichever goes first', async function () {
    await orderSections(database, anna, book, 'name');
    await Promise.all([
      addSection(database, anna, book, 'Harbours'),
      moveSection(database, anna, book, await findSection(database, book, 'Terms'), await findSection(database, book, 'Characters'), 'before'),
    ]);

    expect([['Terms', 'Characters', 'Harbours', 'Notes', 'Plot'], ['Terms', 'Characters', 'Notes', 'Plot', 'Harbours']]).toContainEqual(await shown());
    expect(await readBook(database, anna, book)).toMatchObject({ order: 'hand' });
  });

  it('are added with the heading Description, in the language they are added in or else in the one of the account', async function () {
    const russian = await addSection(database, anna, book, 'Гавани', { language: 'ru' });
    const kept = await addSection(database, anna, book, 'Harbours');

    expect(russian.headings).toEqual(['Описание']);
    expect(kept.headings).toEqual(['Description']);
    await expect(addSection(database, anna, book, 'Quays', { language: 'de' as Language })).rejects.toThrow('The language has to be one of: ru, en');
  });

  it('are ordered in the cards by a rule or by hand, as they were left', async function () {
    const id: string = await findSection(database, book, 'Terms');

    await changeSection(database, anna, book, id, { order: 'backwards' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ order: 'backwards' });

    await changeSection(database, anna, book, id, { order: 'name' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ order: 'name' });

    await changeSection(database, anna, book, id, { order: 'hand' });

    expect(await readSection(database, anna, book, id)).toMatchObject({ order: 'hand' });
  });

  it.each(['count', 'alphabet', null, 5, {}])('are not given an order of cards that is not one of the three rules: %j', async function (order: unknown) {
    const id: string = await findSection(database, book, 'Terms');

    await expect(changeSection(database, anna, book, id, { order: order as Order })).rejects.toThrow('The order has to be one of: hand, name, backwards');
    expect(await readSection(database, anna, book, id)).toMatchObject({ order: 'hand' });
  });

  it('keep the cards of the Plot in the order of the story, by hand only', async function () {
    const plot: string = await findSection(database, book, 'Plot');
    const before: Date = await ageBook(database, book);
    const answer = await refusal(changeSection(database, anna, book, plot, { order: 'name', icon: 'places' }));

    expect(answer).toBeInstanceOf(Refusal);
    expect(answer).toHaveProperty('message', expect.stringContaining('order of the story') as string);
    expect(await readSection(database, anna, book, plot)).toMatchObject({ order: 'hand', icon: 'route' });
    expect(await readChanged(database, book)).toEqual(before);

    await changeSection(database, anna, book, plot, { order: 'hand', icon: 'places' });

    expect(await readSection(database, anna, book, plot)).toMatchObject({ order: 'hand', icon: 'places' });
  });

  it('take the headings of their cards on one line each, in the order given', async function () {
    const id: string = await findSection(database, book, 'Terms');

    await changeSection(database, anna, book, id, { headings: ['  Old\tUse ', 'Origin'] });

    expect(await readSection(database, anna, book, id)).toMatchObject({ headings: ['Old Use', 'Origin'] });

    await changeSection(database, anna, book, id, { headings: [] });

    expect(await readSection(database, anna, book, id)).toMatchObject({ headings: [] });
  });

  it.each([
    [['Origin', 'origin'], 'The heading "origin"'],
    [['Дом', 'дом'], 'The heading "дом"'],
    [['Origin', ' Origin\n'], 'The heading "Origin"'],
    [[''], 'A heading has to be one to 80 characters'],
    [['   '], 'A heading has to be one to 80 characters'],
    [['x'.repeat(81)], 'A heading has to be one to 80 characters'],
    [[5], 'A heading has to be one to 80 characters'],
    [[null], 'A heading has to be one to 80 characters'],
    [Array.from({ length: 41 }, function name(_: unknown, number: number): string {
      return `Heading ${number}`;
    }), 'at most 40'],
    ['Origin', 'at most 40'],
    [null, 'at most 40'],
    [{}, 'at most 40'],
  ])('are not given headings that cannot be used: %j', async function (headings: unknown, message: string) {
    const id: string = await findSection(database, book, 'Terms');
    const before: Date = await ageBook(database, book);

    const answer = await refusal(changeSection(database, anna, book, id, { name: 'Words', headings: headings as string[] }));

    expect(answer).toBeInstanceOf(Refusal);
    expect(answer).toHaveProperty('message', expect.stringContaining(message) as string);
    expect(await readSection(database, anna, book, id)).toMatchObject({ name: 'Terms', headings: ['Description'] });
    expect(await readChanged(database, book)).toEqual(before);
  });
});
