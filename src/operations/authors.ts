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

// Only the first sign-in brings along what was chosen in the browser: later the account decides,
// also when its author gave the choice back to the browser.
export async function enterAuthor(database: Database, account: string, languages: Languages): Promise<Author> {
  const author = await database
    .insertInto('authors')
    .values({ account, chosen_language: languages.chosen ?? null, browser_language: languages.browser })
    .onConflict(function update(conflict) {
      return conflict.column('account').doUpdateSet({ browser_language: languages.browser });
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
