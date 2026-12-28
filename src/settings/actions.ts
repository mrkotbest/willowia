'use server';

import { getDatabase } from '../database/database.ts';
import { keepLanguage } from '../operations/authors.ts';
import { readAuthor } from '../sign-in/author.ts';
import { isChoice, isSetting } from './choices.ts';
import { isLanguage } from './language.ts';
import type { Language } from './language.ts';
import { readBrowserLanguage, remember } from './settings.ts';

export async function choose(name: string, value: string): Promise<void> {
  if (!isSetting(name) || !isChoice(name, value))
    throw new Error(`${JSON.stringify(value)} cannot be chosen for ${JSON.stringify(name)}`);

  if (name === 'language')
    await keepWithAuthor(isLanguage(value) ? value : undefined);

  await remember(name, value);
}

async function keepWithAuthor(chosen: Language | undefined): Promise<void> {
  const author: string | undefined = await readAuthor();

  if (author !== undefined)
    await keepLanguage(getDatabase(), author, { chosen, browser: await readBrowserLanguage() });
}
