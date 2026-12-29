import { cookies, headers } from 'next/headers';
import { AUTOMATIC, FIRST_VISIT, isChoice, NO_BOOK } from './choices.ts';
import type { Choices, Setting } from './choices.ts';
import { isLanguage, preferredLanguage } from './language.ts';
import type { Language } from './language.ts';

type Cookies = Awaited<ReturnType<typeof cookies>>;

// The longest a browser keeps a cookie.
const LIFETIME: number = 400 * 24 * 60 * 60;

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
  const { language } = await readChoices();

  return isLanguage(language) ? language : undefined;
}

export async function readChoices(): Promise<Choices> {
  const store = await cookies();

  return {
    language: readChoice(store, 'language'),
    theme: readChoice(store, 'theme'),
    colour: readChoice(store, 'colour'),
    typeface: readChoice(store, 'typeface'),
    size: readChoice(store, 'size'),
    tree: readChoice(store, 'tree'),
    treeWidth: readChoice(store, 'treeWidth'),
    listWidth: readChoice(store, 'listWidth'),
    book: readChoice(store, 'book'),
  };
}

// Safari forgets a cookie set by a script after a week, so the server sets it.
export async function remember<Name extends Setting>(name: Name, value: Choices[Name]): Promise<void> {
  const store = await cookies();

  if (value === AUTOMATIC || value === NO_BOOK) {
    store.delete(name);

    return;
  }

  store.set(name, value, { maxAge: LIFETIME, httpOnly: true, sameSite: 'lax' });
}

function readChoice<Name extends Setting>(store: Cookies, name: Name): Choices[Name] {
  const value: string | undefined = store.get(name)?.value;

  return isChoice(name, value) ? value : FIRST_VISIT[name];
}
