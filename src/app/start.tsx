import Link from 'next/link';
import { readTexts } from '../settings/settings.ts';
import { start as english } from '../texts/en/start.ts';
import { start as russian } from '../texts/ru/start.ts';

export async function Start() {
  const texts = await readTexts({ en: english, ru: russian });

  return (
    <main>
      <h1>Willowia</h1>
      <p>{texts.tagline}</p>
      <p><a href="/sign-in">{texts.signIn}</a></p>
      <p>{texts.invitation}</p>
      <p><Link href="/privacy">{texts.privacy}</Link></p>
    </main>
  );
}
