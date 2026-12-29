import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { ageBook, ageRemoved, findSection, readChanged } from '../../tools/book-tools.ts';
import { holdRow } from '../../tools/hold-row.ts';
import { refusal } from '../../tools/refusal.ts';
import type { Section } from '../books/section.ts';
import type { Trashed } from '../books/trash.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from './authors.ts';
import { addBook, listBooks, readBook, renameBook } from './books.ts';
import { addCard, addText, listCards, listCardsWithExcerpts, moveCard, readCard } from './cards.ts';
import { changeCard } from './change-card.ts';
import { MissingBook } from './missing-book.ts';
import { MissingCard } from './missing-card.ts';
import { MissingSection } from './missing-section.ts';
import { PlotStays } from './plot-stays.ts';
import { changeSection, moveSection, orderSections, readSection } from './sections.ts';
import { listShelf } from './shelf.ts';
import { listTrash, listTrashedBooks, removeBook, removeCard, removeSection, restoreBook, restoreCard, restoreSection } from './trash.ts';

describe('the trash', function () {
  let database: Database;
  let anna: string;
  let book: string;
  let characters: string;
  let plot: string;
  let terms: string;
  let notes: string;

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
    notes = await findSection(database, book, 'Notes');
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

  async function cardsOf(section: string): Promise<string[]> {
    return (await listCards(database, anna, book, section)).map(function pick({ name }): string {
      return name;
    });
  }

  async function sectionsShown(): Promise<string[]> {
    const { sections } = await readBook(database, anna, book);

    return sections.map(function pick({ name }: Section): string {
      return name;
    });
  }

  async function countIn(name: string): Promise<number | undefined> {
    const { sections } = await readBook(database, anna, book);

    return sections.find(function matches(section: Section): boolean {
      return section.name === name;
    })?.cards;
  }

  describe('for a card', function () {
    it('takes it out of its section, of the counts and of the shelf', async function () {
      const berth: string = await create(terms, 'Berth');

      await create(terms, 'Anchor');
      await removeCard(database, anna, book, berth);

      expect(await cardsOf(terms)).toEqual(['Anchor']);
      expect(await listCardsWithExcerpts(database, anna, book, terms)).toMatchObject([{ name: 'Anchor' }]);
      expect(await readSection(database, anna, book, terms)).toMatchObject({ cards: 1 });
      expect(await countIn('Terms')).toBe(1);
      expect(await listShelf(database, anna)).toMatchObject([{ cards: 1, first: [{ name: 'Anchor' }] }]);
    });

    it('answers for it as for a card that is not there, whatever is done with it', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const berth: string = await create(terms, 'Berth');

      await removeCard(database, anna, book, anchor);

      expect(await refusal(readCard(database, anna, book, anchor))).toBeInstanceOf(MissingCard);
      expect(await refusal(addText(database, anna, book, anchor))).toBeInstanceOf(MissingCard);
      expect(await refusal(moveCard(database, anna, book, anchor, berth, 'after'))).toBeInstanceOf(MissingCard);
      expect(await refusal(moveCard(database, anna, book, berth, anchor, 'before'))).toBeInstanceOf(MissingCard);
    });

    it('gives it back at its place, with its name, its summary and its texts', async function () {
      await create(characters, 'Anna');

      const mark: string = await create(characters, 'Mark');
      const { texts: [appearance] } = await readCard(database, anna, book, mark);

      await create(characters, 'Olga');
      await changeCard(database, anna, book, mark, { summary: 'Keeper of the lighthouse', texts: [{ id: appearance?.id ?? '', body: 'Tall, with a **scar**.' }] });

      const before = await readCard(database, anna, book, mark);

      await removeCard(database, anna, book, mark);
      await restoreCard(database, anna, book, mark);

      expect(await readCard(database, anna, book, mark)).toEqual(before);
      expect(await cardsOf(characters)).toEqual(['Anna', 'Mark', 'Olga']);
    });

    it('gives it back beside its neighbours, though the cards were moved meanwhile', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const berth: string = await create(terms, 'Berth');
      const mooring: string = await create(terms, 'Mooring');
      const quay: string = await create(terms, 'Quay');

      await removeCard(database, anna, book, mooring);
      await moveCard(database, anna, book, quay, anchor, 'before');
      await moveCard(database, anna, book, anchor, berth, 'after');
      await restoreCard(database, anna, book, mooring);

      expect(await cardsOf(terms)).toEqual(['Quay', 'Berth', 'Anchor', 'Mooring']);
    });

    it('gives back once what it is asked for twice', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await removeCard(database, anna, book, anchor);
      await restoreCard(database, anna, book, anchor);

      const before = await ageBook(database, book);

      expect(await restoreCard(database, anna, book, anchor)).toEqual({});
      expect(await readChanged(database, book)).toEqual(before);
      expect(await cardsOf(terms)).toEqual(['Anchor']);
    });

    it('takes once what is deleted twice, and counts its days from the first time', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const berth: string = await create(terms, 'Berth');

      await removeCard(database, anna, book, anchor);
      await ageRemoved(database, 'cards', anchor, 48);
      await removeSection(database, anna, book, terms);

      const before = await ageBook(database, book);
      const listed = await listTrash(database, anna, book);

      await removeCard(database, anna, book, anchor);
      // This one went along with its section.
      await removeCard(database, anna, book, berth);

      expect(await listTrash(database, anna, book)).toEqual(listed);
      expect(await readChanged(database, book)).toEqual(before);
    });

    it('does not say that a card is back when its time ran out at that moment', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await removeCard(database, anna, book, anchor);

      const take = await holdRow(database, 'cards', anchor);
      const answer = refusal(restoreCard(database, anna, book, anchor));

      await take();
      expect(await answer).toBeInstanceOf(MissingCard);
    });

    it('makes the book changed, on the way in and on the way back', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const before = await ageBook(database, book);

      await removeCard(database, anna, book, anchor);
      expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());

      await ageBook(database, book);
      await restoreCard(database, anna, book, anchor);
      expect((await readChanged(database, book)).getTime()).toBeGreaterThan(before.getTime());
    });
  });

  describe('for a section', function () {
    it('takes it out of the book together with its cards, and out of the shelf', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await create(notes, 'Fog');
      await removeSection(database, anna, book, terms);

      expect(await sectionsShown()).toEqual(['Characters', 'Plot', 'Notes']);
      expect(await refusal(readSection(database, anna, book, terms))).toBeInstanceOf(MissingSection);
      expect(await refusal(readCard(database, anna, book, anchor))).toBeInstanceOf(MissingCard);
      expect(await listShelf(database, anna)).toMatchObject([{ cards: 1, first: [{ name: 'Fog' }] }]);
    });

    it('answers for it as for a section that is not there, whatever is done with it', async function () {
      await removeSection(database, anna, book, terms);

      const attempts: Promise<unknown>[] = [
        listCards(database, anna, book, terms),
        addCard(database, anna, book, terms),
        changeSection(database, anna, book, terms, { name: 'Words' }),
        moveSection(database, anna, book, terms, notes, 'after'),
        moveSection(database, anna, book, notes, terms, 'before'),
      ];

      for (const answer of await Promise.all(attempts.map(refusal))) {
        expect(answer).toBeInstanceOf(MissingSection);
      }
    });

    it('gives it back at its place with all it held when it went, and not with what was deleted before', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await create(terms, 'Berth');
      await create(terms, 'Mooring');
      await changeSection(database, anna, book, terms, { icon: 'things', look: 'portraits', order: 'backwards', headings: ['Origin'] });
      await removeCard(database, anna, book, anchor);

      const before = await readSection(database, anna, book, terms);

      await removeSection(database, anna, book, terms);
      await restoreSection(database, anna, book, terms);

      expect(await readSection(database, anna, book, terms)).toEqual(before);
      expect(await sectionsShown()).toEqual(['Characters', 'Plot', 'Terms', 'Notes']);
      expect(await cardsOf(terms)).toEqual(['Berth', 'Mooring']);
    });

    it('gives it back beside its neighbours, though the sections were moved meanwhile', async function () {
      await removeSection(database, anna, book, terms);
      await orderSections(database, anna, book, 'backwards');
      await moveSection(database, anna, book, characters, notes, 'before');
      await restoreSection(database, anna, book, terms);

      // Backwards they stood as Terms, Plot, Notes, Characters.
      expect(await sectionsShown()).toEqual(['Terms', 'Plot', 'Characters', 'Notes']);
    });

    it('never takes the plot, whatever it is called', async function () {
      await changeSection(database, anna, book, plot, { name: 'Story' });

      const answer = await refusal(removeSection(database, anna, book, plot));

      expect(answer).toBeInstanceOf(PlotStays);
      expect(answer).toHaveProperty('message', 'Links change at the events of the Plot, so this section cannot be deleted. It can be renamed');
      expect(await sectionsShown()).toEqual(['Characters', 'Story', 'Terms', 'Notes']);
    });

    it('takes once what is deleted twice, and counts its days from the first time', async function () {
      await removeSection(database, anna, book, terms);
      await ageRemoved(database, 'sections', terms, 48);

      const before = await ageBook(database, book);
      const listed = await listTrash(database, anna, book);

      await removeSection(database, anna, book, terms);

      expect(await listTrash(database, anna, book)).toEqual(listed);
      expect(await readChanged(database, book)).toEqual(before);
    });

    it('does not say that a section is back when its time ran out at that moment', async function () {
      await removeSection(database, anna, book, terms);

      const take = await holdRow(database, 'sections', terms);
      const answer = refusal(restoreSection(database, anna, book, terms));

      await take();
      expect(await answer).toBeInstanceOf(MissingSection);
    });

    it('does not say that a card is back when the time of its section ran out at that moment', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await removeSection(database, anna, book, terms);

      const take = await holdRow(database, 'sections', terms);
      const answer = refusal(restoreCard(database, anna, book, anchor));

      await take();
      expect(await answer).toBeInstanceOf(MissingCard);
    });

    it('leaves a section that is not in it as it is', async function () {
      const before = await ageBook(database, book);

      await restoreSection(database, anna, book, terms);

      expect(await readChanged(database, book)).toEqual(before);
      expect(await sectionsShown()).toEqual(['Characters', 'Plot', 'Terms', 'Notes']);
    });

    it('comes back with a card that is taken back, and leaves its other cards where they are', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const berth: string = await create(terms, 'Berth');

      await create(terms, 'Mooring');
      await removeCard(database, anna, book, anchor);
      await removeSection(database, anna, book, terms);

      expect(await restoreCard(database, anna, book, anchor)).toEqual({ section: 'Terms' });
      expect(await sectionsShown()).toEqual(['Characters', 'Plot', 'Terms', 'Notes']);
      expect(await cardsOf(terms)).toEqual(['Anchor']);

      // Each of the others can be taken back by itself from now on.
      expect(await restoreCard(database, anna, book, berth)).toEqual({});
      expect(await cardsOf(terms)).toEqual(['Anchor', 'Berth']);
    });

    it('comes back with a card that went along with it as well', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await create(terms, 'Berth');
      await removeSection(database, anna, book, terms);

      expect(await restoreCard(database, anna, book, anchor)).toEqual({ section: 'Terms' });
      expect(await cardsOf(terms)).toEqual(['Anchor']);
    });
  });

  describe('for a book', function () {
    it('takes it off the shelf, and answers for it as for a book that is not there', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const other: string = (await addBook(database, anna, 'Winter Post')).id;

      await removeBook(database, anna, book);

      const attempts: Promise<unknown>[] = [
        readBook(database, anna, book),
        renameBook(database, anna, book, 'The Glass Pier'),
        readCard(database, anna, book, anchor),
        addCard(database, anna, book, terms),
        removeCard(database, anna, book, anchor),
        restoreCard(database, anna, book, anchor),
        listTrash(database, anna, book),
      ];

      for (const answer of await Promise.all(attempts.map(refusal))) {
        expect(answer).toBeInstanceOf(MissingBook);
      }

      expect(await listBooks(database, anna)).toMatchObject([{ id: other }]);
      expect(await listShelf(database, anna)).toMatchObject([{ id: other }]);
    });

    it('gives it back at its place on the shelf, with all it held and with its own trash', async function () {
      const anchor: string = await create(terms, 'Anchor');

      await create(terms, 'Berth');
      await removeCard(database, anna, book, anchor);
      await addBook(database, anna, 'Winter Post');

      const before = await readBook(database, anna, book);
      const shelf = await listShelf(database, anna);

      await removeBook(database, anna, book);
      await restoreBook(database, anna, book);

      expect(await readBook(database, anna, book)).toEqual(before);
      expect(await listShelf(database, anna)).toEqual(shelf);
      expect(await cardsOf(terms)).toEqual(['Berth']);
      expect(await listTrash(database, anna, book)).toMatchObject([{ name: 'Anchor' }]);
    });

    it('counts it in the turn in which new books get their drawings', async function () {
      const second = await addBook(database, anna, 'Winter Post');

      await removeBook(database, anna, book);

      expect(second.drawing).toBe('river');
      expect((await addBook(database, anna, 'The Salt Road')).drawing).toBe('berry');
    });

    it('takes once what is deleted twice, and counts its days from the first time', async function () {
      await removeBook(database, anna, book);
      await ageRemoved(database, 'books', book, 48);

      const listed = await listTrashedBooks(database, anna);

      await removeBook(database, anna, book);

      expect(await listTrashedBooks(database, anna)).toEqual(listed);
    });

    it('leaves a book that is not in it as it is', async function () {
      const before = await readBook(database, anna, book);

      await restoreBook(database, anna, book);

      expect(await readBook(database, anna, book)).toEqual(before);
    });

    it('is a list of its own for each author, the book deleted last first', async function () {
      const second: string = (await addBook(database, anna, 'Winter Post')).id;

      expect(await listTrashedBooks(database, anna)).toEqual([]);

      await removeBook(database, anna, book);
      await removeBook(database, anna, second);

      expect(await listTrashedBooks(database, anna)).toEqual([
        { kind: 'book', id: second, name: 'Winter Post', removed: expect.any(Date) as Date },
        { kind: 'book', id: book, name: 'The Glass Harbour', removed: expect.any(Date) as Date },
      ]);
      expect(await listTrashedBooks(database, await enter())).toEqual([]);
    });
  });

  describe('of a book', function () {
    async function listed(): Promise<string[]> {
      return (await listTrash(database, anna, book)).map(function pick({ name }: Trashed): string {
        return name;
      });
    }

    it('lists what was deleted, the last first, each with what tells it from the others', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const fog: string = await create(notes, 'Fog');

      await create(terms, 'Berth');
      await create(terms, 'Mooring');

      expect(await listTrash(database, anna, book)).toEqual([]);

      await removeCard(database, anna, book, anchor);
      await changeSection(database, anna, book, terms, { icon: 'things' });
      await removeSection(database, anna, book, terms);
      await removeCard(database, anna, book, fog);

      // The section counts the cards that went with it. The one deleted before has a row of its own.
      expect(await listTrash(database, anna, book)).toEqual([
        { kind: 'card', id: fog, name: 'Fog', section: 'Notes', removed: expect.any(Date) as Date },
        { kind: 'section', id: terms, name: 'Terms', icon: 'things', cards: 2, removed: expect.any(Date) as Date },
        { kind: 'card', id: anchor, name: 'Anchor', section: 'Terms', removed: expect.any(Date) as Date },
      ]);
    });

    it('lists the other cards of a section by themselves once it has come back with one of them, from the day it was deleted', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const berth: string = await create(terms, 'Berth');
      const mooring: string = await create(terms, 'Mooring');

      await removeSection(database, anna, book, terms);

      const removed: Date | undefined = (await listTrash(database, anna, book))[0]?.removed;

      await restoreCard(database, anna, book, anchor);

      expect(await listTrash(database, anna, book)).toEqual([
        { kind: 'card', id: berth, name: 'Berth', section: 'Terms', removed },
        { kind: 'card', id: mooring, name: 'Mooring', section: 'Terms', removed },
      ]);
    });

    it('no longer lists what was taken back, nor what lies in the trash of another book', async function () {
      const anchor: string = await create(terms, 'Anchor');
      const other: string = (await addBook(database, anna, 'Winter Post')).id;

      await removeSection(database, anna, other, await findSection(database, other, 'Terms'));
      await removeCard(database, anna, book, anchor);
      await removeSection(database, anna, book, notes);

      expect(await listed()).toEqual(['Notes', 'Anchor']);

      await restoreCard(database, anna, book, anchor);
      await restoreSection(database, anna, book, notes);

      expect(await listed()).toEqual([]);
    });
  });

  describe('for whoever asks', function () {
    it('answers a thing of another book, a missing one and a malformed identifier all the same', async function () {
      const other: string = (await addBook(database, anna, 'Winter Post')).id;
      const foreign: string = await findSection(database, other, 'Terms');
      const card: string = await addCard(database, anna, other, foreign);

      for (const id of [card, randomUUID(), 'not an identifier', undefined, null, 5, {}]) {
        expect(await refusal(removeCard(database, anna, book, id as string))).toEqual(new MissingCard());
        expect(await refusal(restoreCard(database, anna, book, id as string))).toEqual(new MissingCard());
      }

      for (const id of [foreign, randomUUID(), 'not an identifier', undefined, null, 5, {}]) {
        expect(await refusal(removeSection(database, anna, book, id as string))).toEqual(new MissingSection());
        expect(await refusal(restoreSection(database, anna, book, id as string))).toEqual(new MissingSection());
      }

      expect(await listCards(database, anna, other, foreign)).toMatchObject([{ id: card }]);
    });

    it('answers the book of another author, a missing one and a malformed identifier all the same', async function () {
      const boris: string = await enter();
      const anchor: string = await create(terms, 'Anchor');

      for (const [author, within] of [[boris, book], [anna, randomUUID()], [anna, 'not an identifier'], [anna, undefined], [anna, {}]]) {
        const attempts: Promise<unknown>[] = [
          removeCard(database, author as string, within as string, anchor),
          restoreCard(database, author as string, within as string, anchor),
          removeSection(database, author as string, within as string, terms),
          restoreSection(database, author as string, within as string, terms),
          removeBook(database, author as string, within as string),
          restoreBook(database, author as string, within as string),
          listTrash(database, author as string, within as string),
        ];

        for (const answer of await Promise.all(attempts.map(refusal))) {
          expect(answer).toEqual(new MissingBook());
        }
      }

      expect(await cardsOf(terms)).toEqual(['Anchor']);
    });

    it('does not give a deleted book to another author', async function () {
      await removeBook(database, anna, book);

      expect(await refusal(restoreBook(database, await enter(), book))).toEqual(new MissingBook());
      expect(await listBooks(database, anna)).toEqual([]);
    });
  });

  it('keeps the words that were still on their way when their card, its section or its book was deleted', async function () {
    const anchor: string = await create(terms, 'Anchor');
    const { texts: [description] } = await readCard(database, anna, book, anchor);

    async function write(name: string): Promise<void> {
      await changeCard(database, anna, book, anchor, { name, texts: [{ id: description?.id ?? '', body: `The words of ${name}` }] });
    }

    await removeCard(database, anna, book, anchor);
    await write('Card');
    await restoreCard(database, anna, book, anchor);
    expect(await readCard(database, anna, book, anchor)).toMatchObject({ name: 'Card', texts: [{ body: 'The words of Card' }] });

    await removeSection(database, anna, book, terms);
    await write('Section');
    await restoreSection(database, anna, book, terms);
    expect(await readCard(database, anna, book, anchor)).toMatchObject({ name: 'Section', texts: [{ body: 'The words of Section' }] });

    await removeBook(database, anna, book);
    await write('Book');
    await restoreBook(database, anna, book);
    expect(await readCard(database, anna, book, anchor)).toMatchObject({ name: 'Book', texts: [{ body: 'The words of Book' }] });
  });
});
