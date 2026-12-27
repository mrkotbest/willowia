import { sql } from 'kysely';
import type { Database } from '../database/database.ts';
import type { Language } from '../settings/language.ts';

interface Author {
  id: string;
  chosenLanguage: Language | undefined;
}

interface Languages {
  chosen?: Language;
  browser: Language;
}

// A choice kept with the account wins over one made in this browser before signing in.
export async function enterAuthor(database: Database, account: string, languages: Languages): Promise<Author> {
  const author = await database
    .insertInto('authors')
    .values({ account, chosen_language: languages.chosen ?? null, browser_language: languages.browser })
    .onConflict(function update(conflict) {
      return conflict.column('account').doUpdateSet({
        chosen_language: sql`coalesce(authors.chosen_language, excluded.chosen_language)`,
        browser_language: sql`excluded.browser_language`,
      });
    })
    .returning(['id', 'chosen_language'])
    .executeTakeFirstOrThrow();

  return { id: author.id, chosenLanguage: author.chosen_language ?? undefined };
}

export async function findAuthor(database: Database, account: string): Promise<string | undefined> {
  const author = await database.selectFrom('authors').select('id').where('account', '=', account).executeTakeFirst();

  return author?.id;
}

// Without a choice the language follows the browser again.
export async function keepLanguage(database: Database, author: string, languages: Languages): Promise<void> {
  await database
    .updateTable('authors')
    .set({ chosen_language: languages.chosen ?? null, browser_language: languages.browser })
    .where('id', '=', author)
    .execute();
}
