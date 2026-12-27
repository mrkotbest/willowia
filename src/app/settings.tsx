import { chooseLanguage, chooseTheme } from '../settings/actions.ts';
import { LANGUAGES } from '../settings/language.ts';
import type { Language } from '../settings/language.ts';
import { AUTOMATIC, readChosenLanguage, readChosenTheme, readTexts } from '../settings/settings.ts';
import { THEMES } from '../settings/theme.ts';
import type { Theme } from '../settings/theme.ts';
import { NAME as ENGLISH } from '../texts/en/name.ts';
import { settings as english } from '../texts/en/settings.ts';
import { NAME as RUSSIAN } from '../texts/ru/name.ts';
import { settings as russian } from '../texts/ru/settings.ts';
import { Choice } from './choice.tsx';

const NAMES: Record<Language, string> = { en: ENGLISH, ru: RUSSIAN };

export async function Settings() {
  const texts = await readTexts({ en: english, ru: russian });
  const languages = [
    { value: AUTOMATIC, name: texts.automaticLanguage },
    ...LANGUAGES.map(function describe(language: Language) {
      return { value: language, name: NAMES[language], language };
    }),
  ];
  const themes = [
    { value: AUTOMATIC, name: texts.automaticTheme },
    ...THEMES.map(function describe(theme: Theme) {
      return { value: theme, name: texts[theme] };
    }),
  ];

  return (
    <footer>
      <Choice label={texts.language} options={languages} value={await readChosenLanguage() ?? AUTOMATIC} choose={chooseLanguage} />
      <Choice label={texts.theme} options={themes} value={await readChosenTheme() ?? AUTOMATIC} choose={chooseTheme} />
    </footer>
  );
}
