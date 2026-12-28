import { readTexts } from '../../settings/settings.ts';
import { refusal as english } from '../../texts/en/refusal.ts';
import { refusal as russian } from '../../texts/ru/refusal.ts';
import { DeadEnd } from '../dead-end.tsx';

export default async function Page() {
  const { heading, lead, another } = await readTexts({ en: english, ru: russian });

  return <DeadEnd heading={heading} lead={lead} next={another} to="/" />;
}
