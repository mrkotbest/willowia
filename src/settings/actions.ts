'use server';

import { cookies } from 'next/headers';
import { isLanguage } from './language.ts';
import { AUTOMATIC, LANGUAGE_COOKIE, THEME_COOKIE } from './settings.ts';
import { isTheme } from './theme.ts';

// The longest a browser keeps a cookie.
const LIFETIME: number = 400 * 24 * 60 * 60;

export async function chooseLanguage(value: string): Promise<void> {
  await remember(LANGUAGE_COOKIE, value, isLanguage);
}

export async function chooseTheme(value: string): Promise<void> {
  await remember(THEME_COOKIE, value, isTheme);
}

// Safari forgets a cookie set by a script after a week, so the server sets it.
async function remember(name: string, value: string, isKnown: (value: string) => boolean): Promise<void> {
  const store = await cookies();

  if (value === AUTOMATIC) {
    store.delete(name);

    return;
  }

  if (!isKnown(value))
    throw new Error(`${JSON.stringify(value)} cannot be chosen as ${name}`);

  store.set(name, value, { maxAge: LIFETIME, httpOnly: true, sameSite: 'lax' });
}
