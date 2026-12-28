'use server';

import { revalidatePath } from 'next/cache';
import type { Drawing } from '../../books/drawings.ts';
import type { Order, Side } from '../../books/order.ts';
import type { SectionChange } from '../../books/section.ts';
import { getDatabase } from '../../database/database.ts';
import type { Database } from '../../database/database.ts';
import * as books from '../../operations/books.ts';
import * as sections from '../../operations/sections.ts';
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
  await write(function add(database, author: string): Promise<unknown> {
    return sections.addSection(database, author, book, name);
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

export async function orderSections(book: string, order: Order): Promise<void> {
  await write(function choose(database, author: string): Promise<void> {
    return sections.orderSections(database, author, book, order);
  });
}

// The answer brings the open page along as it is now, and whatever else the browser has kept is out of date.
async function write<Result>(work: (database: Database, author: string) => Promise<Result>): Promise<Result> {
  const result = await work(getDatabase(), await requireAuthor());

  revalidatePath('/books', 'layout');

  return result;
}
