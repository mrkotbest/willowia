import { readTexts } from '../settings/settings.ts';
import { missing as english } from '../texts/en/missing.ts';
import { missing as russian } from '../texts/ru/missing.ts';
import { DeadEnd } from './dead-end.tsx';

export default async function NotFound() {
  const { heading, lead, books } = await readTexts({ en: english, ru: russian });

  return <DeadEnd heading={heading} lead={lead} next={books} to="/books" />;
}
