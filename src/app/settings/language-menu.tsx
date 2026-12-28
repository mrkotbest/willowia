'use client';

import { GlobeIcon } from 'lucide-react';
import { ChoiceMenu } from '../../parts/choice-menu.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { offerLanguages } from './offers.ts';

export function LanguageMenu() {
  const { settings } = useTexts();
  const [language, chooseLanguage] = useSetting('language');

  return <ChoiceMenu name={settings.language} icon={GlobeIcon} choices={offerLanguages(settings.languages)} value={language} onChoose={chooseLanguage} />;
}
