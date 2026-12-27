import { readTexts } from '../settings/settings.ts';
import { start as english } from '../texts/en/start.ts';
import { start as russian } from '../texts/ru/start.ts';
import { Settings } from './settings.tsx';

export default async function Page() {
  const texts = await readTexts({ en: english, ru: russian });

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
