'use server';

import { getDatabase } from '../database/database.ts';
import { keepLanguage } from '../operations/authors.ts';
import { readAuthor } from '../sign-in/author.ts';
import { isLanguage } from './language.ts';
import type { Language } from './language.ts';
import { AUTOMATIC, LANGUAGE_COOKIE, readBrowserLanguage, remember, THEME_COOKIE } from './settings.ts';
import { isTheme } from './theme.ts';

export async function chooseLanguage(value: string): Promise<void> {
  const chosen: Language | undefined = requireKnown(value, isLanguage);
  const author: string | undefined = await readAuthor();

  if (author !== undefined)
    await keepLanguage(getDatabase(), author, { chosen, browser: await readBrowserLanguage() });

  await remember(LANGUAGE_COOKIE, chosen);
}

export async function chooseTheme(value: string): Promise<void> {
  await remember(THEME_COOKIE, requireKnown(value, isTheme));
}

function requireKnown<Value extends string>(value: string, isKnown: (value: unknown) => value is Value): Value | undefined {
  if (value === AUTOMATIC)
    return undefined;

  if (!isKnown(value))
    throw new Error(`${JSON.stringify(value)} cannot be chosen`);

  return value;
}
