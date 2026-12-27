import { cookies, headers } from 'next/headers';
import { isLanguage, preferredLanguage } from './language.ts';
import type { Language } from './language.ts';
import { isTheme } from './theme.ts';
import type { Theme } from './theme.ts';

// The longest a browser keeps a cookie.
const LIFETIME: number = 400 * 24 * 60 * 60;

export const LANGUAGE_COOKIE: string = 'language';
export const THEME_COOKIE: string = 'theme';

// Stands for no choice of the author's own: the browser or the system decides.
export const AUTOMATIC: string = 'automatic';

export async function readLanguage(): Promise<Language> {
  const chosen: Language | undefined = await readChosenLanguage();

  return chosen ?? readBrowserLanguage();
}

export async function readBrowserLanguage(): Promise<Language> {
  return preferredLanguage((await headers()).get('accept-language') ?? '');
}

export async function readTexts<Texts>(catalogues: Record<Language, Texts>): Promise<Texts> {
  return catalogues[await readLanguage()];
}

export async function readChosenLanguage(): Promise<Language | undefined> {
  const value: string | undefined = (await cookies()).get(LANGUAGE_COOKIE)?.value;

  return isLanguage(value) ? value : undefined;
}

export async function readChosenTheme(): Promise<Theme | undefined> {
  const value: string | undefined = (await cookies()).get(THEME_COOKIE)?.value;

  return isTheme(value) ? value : undefined;
}

// Safari forgets a cookie set by a script after a week, so the server sets it.
export async function remember(name: string, value: string | undefined): Promise<void> {
  const store = await cookies();

  if (value === undefined) {
    store.delete(name);

    return;
  }

  store.set(name, value, { maxAge: LIFETIME, httpOnly: true, sameSite: 'lax' });
}
