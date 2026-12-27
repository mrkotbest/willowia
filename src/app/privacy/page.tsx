import Link from 'next/link';
import { readTexts } from '../../settings/settings.ts';
import { privacy as english } from '../../texts/en/privacy.ts';
import { privacy as russian } from '../../texts/ru/privacy.ts';
import { Settings } from '../settings.tsx';

export default async function Page() {
  const texts = await readTexts({ en: english, ru: russian });

  return (
    <>
      <main>
        <h1>{texts.heading}</h1>
        <p>{texts.account}</p>
        <p>{texts.google}</p>
        <p>{texts.books}</p>
        <p>{texts.assistants}</p>
        <p>{texts.logs}</p>
        <p>{texts.access}</p>
        <p>{texts.use}</p>
        <p>{texts.cookies}</p>
        <p>{texts.removal}</p>
        <p><Link href="/">{texts.back}</Link></p>
      </main>
      <Settings />
    </>
  );
}
