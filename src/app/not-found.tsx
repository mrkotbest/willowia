import Link from 'next/link';
import { readTexts } from '../settings/settings.ts';
import { missing as english } from '../texts/en/missing.ts';
import { missing as russian } from '../texts/ru/missing.ts';
import { Notice } from './notice.tsx';

export default async function NotFound() {
  const texts = await readTexts({ en: english, ru: russian });

  return <Notice heading={texts.heading} text={texts.explanation}><Link href="/">{texts.back}</Link></Notice>;
}
