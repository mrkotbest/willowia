import type { Language } from '../settings/language.ts';
import { readLanguage } from '../settings/settings.ts';
import { start as english } from '../texts/en/start.ts';
import { start as russian } from '../texts/ru/start.ts';
import { Settings } from './settings.tsx';

const TEXTS: Record<Language, typeof english> = { en: english, ru: russian };

export default async function Page() {
  const texts = TEXTS[await readLanguage()];

  return (
    <>
      <main>
        <h1>Willowia</h1>
        <p>{texts.tagline}</p>
      </main>
      <Settings />
    </>
  );
}
