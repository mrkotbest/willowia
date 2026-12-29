import type { Database } from '../database/database.ts';
import type { Language } from '../settings/language.ts';
import { sections as english } from '../texts/en/sections.ts';
import { sections as russian } from '../texts/ru/sections.ts';

const SECTIONS: Record<Language, typeof english> = { en: english, ru: russian };

// What a new section and its cards are named in: the language the site is shown in,
// or without one the language kept with the account.
export async function readStartingTexts(database: Database, author: string, language: Language | undefined): Promise<typeof english> {
  return SECTIONS[language ?? await readLanguage(database, author)];
}

async function readLanguage(database: Database, author: string): Promise<Language> {
  const languages = await database.selectFrom('authors').select(['chosen_language', 'browser_language']).where('id', '=', author).executeTakeFirstOrThrow();

  return languages.chosen_language ?? languages.browser_language;
}
