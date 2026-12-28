'use client';

import { ChoiceMenu } from '../../parts/choice-menu.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { THEME_ICONS, offerThemes } from './offers.ts';
import type { Texts } from './offers.ts';

export function ThemeMenu({ texts }: { texts: Texts }) {
  const [theme, chooseTheme] = useSetting('theme');

  return <ChoiceMenu name={texts.theme} icon={THEME_ICONS[theme]} choices={offerThemes(texts.themes)} value={theme} onChoose={chooseTheme} />;
}
