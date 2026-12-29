'use server';

import { revalidatePath } from 'next/cache';
import type { Drawing } from '../../books/drawings.ts';
import type { SectionOrder, Side } from '../../books/order.ts';
import type { SectionChange } from '../../books/section.ts';
import { getDatabase } from '../../database/database.ts';
import type { Database } from '../../database/database.ts';
import * as books from '../../operations/books.ts';
import * as cards from '../../operations/cards.ts';
import * as sections from '../../operations/sections.ts';
import * as trash from '../../operations/trash.ts';
import type { Language } from '../../settings/language.ts';
import { readLanguage } from '../../settings/settings.ts';
import { requireAuthor } from '../../sign-in/author.ts';

// Gives the identifier of the new book, so that it can be entered at once.
export async function addBook(name: string, drawing: Drawing): Promise<string> {
  const language: Language = await readLanguage();

  return write(async function add(database, author: string): Promise<string> {
    const { id } = await books.addBook(database, author, name, { drawing, language });

    return id;
  });
}

export async function renameBook(book: string, name: string): Promise<void> {
  await write(function rename(database, author: string): Promise<void> {
    return books.renameBook(database, author, book, name);
  });
}

export async function chooseDrawing(book: string, drawing: Drawing): Promise<void> {
  await write(function choose(database, author: string): Promise<void> {
    return books.chooseDrawing(database, author, book, drawing);
  });
}

export async function addSection(book: string, name: string): Promise<void> {
  const language: Language = await readLanguage();

  await write(function add(database, author: string): Promise<unknown> {
    return sections.addSection(database, author, book, name, { language });
  });
}

export async function changeSection(book: string, section: string, change: SectionChange): Promise<void> {
  await write(function apply(database, author: string): Promise<void> {
    return sections.changeSection(database, author, book, section, change);
  });
}

export async function moveSection(book: string, section: string, neighbour: string, side: Side): Promise<void> {
  await write(function move(database, author: string): Promise<void> {
    return sections.moveSection(database, author, book, section, neighbour, side);
  });
}

export async function orderSections(book: string, order: SectionOrder): Promise<void> {
  await write(function choose(database, author: string): Promise<void> {
    return sections.orderSections(database, author, book, order);
  });
}

// Gives the identifier of the new card, so that it can be opened at once.
export async function addCard(book: string, section: string): Promise<string> {
  return write(function add(database, author: string): Promise<string> {
    return cards.addCard(database, author, book, section);
  });
}

// Gives the identifier of the new text.
export async function addText(book: string, card: string): Promise<string> {
  return write(function add(database, author: string): Promise<string> {
    return cards.addText(database, author, book, card);
  });
}

export async function moveCard(book: string, card: string, neighbour: string, side: Side): Promise<void> {
  await write(function move(database, author: string): Promise<void> {
    return cards.moveCard(database, author, book, card, neighbour, side);
  });
}

export async function removeBook(book: string): Promise<void> {
  await remove(function apply(database, author: string): Promise<void> {
    return trash.removeBook(database, author, book);
  });
}

export async function removeSection(book: string, section: string): Promise<void> {
  await remove(function apply(database, author: string): Promise<void> {
    return trash.removeSection(database, author, book, section);
  });
}

export async function removeCard(book: string, card: string): Promise<void> {
  await remove(function apply(database, author: string): Promise<void> {
    return trash.removeCard(database, author, book, card);
  });
}

export async function restoreBook(book: string): Promise<undefined> {
  await write(function apply(database, author: string): Promise<void> {
    return trash.restoreBook(database, author, book);
  });
}

export async function restoreSection(book: string, section: string): Promise<undefined> {
  await write(function apply(database, author: string): Promise<void> {
    return trash.restoreSection(database, author, book, section);
  });
}

// Gives the name of the section that came back with the card, if it lay in the trash too.
export async function restoreCard(book: string, card: string): Promise<string | undefined> {
  const { section } = await write(function apply(database, author: string) {
    return trash.restoreCard(database, author, book, card);
  });

  return section;
}

// The open page may show what is deleted, and brought along with the answer it would say that nothing is there.
// So it is left first, and read again after that.
async function remove(work: (database: Database, author: string) => Promise<void>): Promise<void> {
  await work(getDatabase(), await requireAuthor());
}

// The answer brings the open page along as it is now, and whatever else the browser has kept is out of date.
async function write<Result>(work: (database: Database, author: string) => Promise<Result>): Promise<Result> {
  const result = await work(getDatabase(), await requireAuthor());

  revalidatePath('/books', 'layout');

  return result;
}
