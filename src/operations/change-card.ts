import { sql } from 'kysely';
import type { RawBuilder, Transaction } from 'kysely';
import type { CardChange } from '../books/card.ts';
import { fingerprint, splice } from '../books/text.ts';
import type { Splice, TextChange } from '../books/text.ts';
import type { Database } from '../database/database.ts';
import type { Tables } from '../database/tables.ts';
import { identify } from './arrangement.ts';
import { changeBook } from './change-book.ts';
import { requireBody, requireCardChange } from './check-change.ts';
import { requireAnyCard } from './cards.ts';
import { MissingText } from './missing-text.ts';
import { lockAnyBook } from './require-book.ts';
import { StaleText } from './stale-text.ts';
import { UnusableValue } from './unusable-value.ts';

interface Stored {
  id: string;
  name: string;
  body: string;
  removed: boolean;
}

interface Rewrite {
  old: Stored;
  text: Stored;
}

// Everything in the change is checked before anything is written, and it is written completely or not at all.
// What is named but stands as it stands writes nothing, and the revision the card has is given.
export async function changeCard(database: Database, author: string, book: string, card: string, change: CardChange): Promise<number> {
  const checked = requireCardChange(change);

  return database.transaction().execute(async function update(transaction): Promise<number> {
    // Words can still be on their way when the card, its section or its book is deleted, and are kept with it in the trash.
    const { id, removed } = await lockAnyBook(transaction, author, book);
    const found = await requireAnyCard(transaction, id, card);
    const before: Stored[] = await readNamed(transaction, found.id, checked.texts);
    const after: Stored[] = applyTexts(before, checked.texts);
    const changed: Rewrite[] = after
      .map(function pair(text: Stored, place: number): Rewrite {
        return { old: before[place] as Stored, text };
      })
      .filter(differs);
    const renamed: boolean = (checked.name ?? found.name) !== found.name || (checked.summary ?? found.summary) !== found.summary;

    if (!renamed && changed.length === 0)
      return found.revision;

    const revision: number = found.revision + 1;

    await transaction.updateTable('cards').set({ name: checked.name, summary: checked.summary, revision }).where('id', '=', found.id).execute();

    for (const { old, text } of changed) {
      await transaction
        .updateTable('texts')
        .set({ name: text.name, body: text.body, removed_at: removedAt(old, text) })
        .where('id', '=', text.id)
        .execute();
    }

    if (removed === null)
      await changeBook(transaction, author, id);

    return revision;
  });
}

// The texts the change names, as the card holds them, removed ones too, so that words another window sends for one are kept with it.
async function readNamed(transaction: Transaction<Tables>, card: string, named: TextChange[]): Promise<Stored[]> {
  const ids: string[] = [...new Set(named.map(identify))];

  if (ids.length === 0)
    return [];

  const found = await transaction.selectFrom('texts').select(['id', 'name', 'body', 'removed_at']).where('card', '=', card).where('id', 'in', ids).execute();

  if (found.length !== ids.length)
    throw new MissingText();

  return found.map(function keep(text): Stored {
    return { id: text.id, name: text.name, body: text.body, removed: text.removed_at !== null };
  });
}

// The change as it would leave the texts, in the order they were read; one named twice takes both.
function applyTexts(stored: Stored[], named: TextChange[]): Stored[] {
  const texts: Stored[] = stored.map(function copy(text: Stored): Stored {
    return { ...text };
  });
  const stale: string[] = [];

  for (const change of named) {
    const text = texts.find(function same(candidate: Stored): boolean {
      return candidate.id === change.id;
    });

    if (text === undefined)
      throw new MissingText();

    text.name = change.name ?? text.name;
    text.removed = change.removed ?? text.removed;

    if (typeof change.body === 'string')
      text.body = change.body;
    else if (change.body?.over.includes(fingerprint(text.body)))
      text.body = putIn(text.body, change.body);
    else if (change.body !== undefined)
      stale.push(text.id);
  }

  if (stale.length > 0)
    throw new StaleText(stale);

  return texts;
}

function differs({ old, text }: Rewrite): boolean {
  return text.name !== old.name || text.body !== old.body || text.removed !== old.removed;
}

// Undefined leaves the column as it is; a text that comes back has no time of removal.
function removedAt(old: Stored, text: Stored): RawBuilder<Date> | null | undefined {
  if (text.removed === old.removed)
    return undefined;

  return text.removed ? sql<Date>`now()` : null;
}

function putIn(body: string, words: Splice): string {
  if (words.from < 0 || words.rest < 0 || words.from + words.rest > body.length)
    throw new UnusableValue(`Of the ${body.length} characters ${words.from} cannot stay at the beginning and ${words.rest} at the end`);

  return requireBody(splice(body, words));
}
