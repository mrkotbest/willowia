import { readTexts } from '../../settings/settings.ts';
import { refusal as english } from '../../texts/en/refusal.ts';
import { refusal as russian } from '../../texts/ru/refusal.ts';
import { Notice } from '../notice.tsx';

export default async function Page() {
  const texts = await readTexts({ en: english, ru: russian });

  return <Notice heading={texts.heading} text={texts.explanation}><a href="/sign-in">{texts.again}</a></Notice>;
}
