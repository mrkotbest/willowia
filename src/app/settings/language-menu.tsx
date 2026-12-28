'use client';

import { GlobeIcon } from 'lucide-react';
import { ChoiceMenu } from '../../parts/choice-menu.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { offerLanguages } from './offers.ts';
import type { Texts } from './offers.ts';

export function LanguageMenu({ texts }: { texts: Texts }) {
  const [language, chooseLanguage] = useSetting('language');

  return <ChoiceMenu name={texts.language} icon={GlobeIcon} choices={offerLanguages(texts.languages)} value={language} onChoose={chooseLanguage} />;
}
