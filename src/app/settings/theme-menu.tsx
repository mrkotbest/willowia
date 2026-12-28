'use client';

import { ChoiceMenu } from '../../parts/choice-menu.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { THEME_ICONS, offerThemes } from './offers.ts';

export function ThemeMenu() {
  const { settings } = useTexts();
  const [theme, chooseTheme] = useSetting('theme');

  return <ChoiceMenu name={settings.theme} icon={THEME_ICONS[theme]} choices={offerThemes(settings.themes)} value={theme} onChoose={chooseTheme} />;
}
