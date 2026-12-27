import { chooseLanguage, chooseTheme } from '../settings/actions.ts';
import type { Language } from '../settings/language.ts';
import { AUTOMATIC, readChosenLanguage, readChosenTheme, readLanguage } from '../settings/settings.ts';
import { NAME as ENGLISH } from '../texts/en/name.ts';
import { settings as english } from '../texts/en/settings.ts';
import { NAME as RUSSIAN } from '../texts/ru/name.ts';
import { settings as russian } from '../texts/ru/settings.ts';
import { Choice } from './choice.tsx';

const TEXTS: Record<Language, typeof english> = { en: english, ru: russian };

export async function Settings() {
  const texts = TEXTS[await readLanguage()];
  const languages = [
    { value: AUTOMATIC, name: texts.automaticLanguage },
    { value: 'ru', name: RUSSIAN, language: 'ru' },
    { value: 'en', name: ENGLISH, language: 'en' },
  ];
  const themes = [
    { value: AUTOMATIC, name: texts.automaticTheme },
    { value: 'light', name: texts.light },
    { value: 'dark', name: texts.dark },
  ];

  return (
    <footer>
      <Choice label={texts.language} options={languages} value={await readChosenLanguage() ?? AUTOMATIC} choose={chooseLanguage} />
      <Choice label={texts.theme} options={themes} value={await readChosenTheme() ?? AUTOMATIC} choose={chooseTheme} />
    </footer>
  );
}
