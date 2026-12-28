'use client';

import { ChoiceList } from '../../parts/choice-list.tsx';
import { Slider } from '../../parts/slider.tsx';
import { CHOICES } from '../../settings/choices.ts';
import type { Choices } from '../../settings/choices.ts';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { ColourToggles } from './colour-toggles.tsx';
import { offerLanguages } from './offers.ts';
import { Row } from './row.tsx';
import { ThemeToggles } from './theme-toggles.tsx';

const LIST: string = 'w-48 max-sm:w-full';

// Every typeface is named in its own letters.
const FACES: Record<Choices['typeface'], string> = {
  golos: 'font-(family-name:--golos)',
  onest: 'font-(family-name:--onest)',
  source: 'font-(family-name:--source)',
};

export function LookPane() {
  const { settings } = useTexts();
  const [language, chooseLanguage] = useSetting('language');
  const [typeface, chooseTypeface] = useSetting('typeface');
  const [size, chooseSize] = useSetting('size');
  const typefaces = CHOICES.typeface.map(function offer(value: Choices['typeface']) {
    return { value, name: settings.typefaces[value], className: FACES[value] };
  });

  function moveSlider(index: number): void {
    chooseSize(CHOICES.size[index] ?? size);
  }

  return (
    <>
      <Row name={settings.language}>
        <ChoiceList name={settings.language} choices={offerLanguages(settings.languages)} value={language} onChoose={chooseLanguage} className={LIST} />
      </Row>
      <Row name={settings.theme}>
        <ThemeToggles />
      </Row>
      <Row name={settings.colour}>
        <ColourToggles />
      </Row>
      <Row name={settings.typeface}>
        <ChoiceList name={settings.typeface} choices={typefaces} value={typeface} onChoose={chooseTypeface} className={LIST} />
      </Row>
      <Row name={settings.size}>
        <Slider name={settings.size} least={0} most={CHOICES.size.length - 1} value={CHOICES.size.indexOf(size)} shown={size} onChoose={moveSlider} />
      </Row>
      <p className="mt-3 rounded-lg bg-muted px-4 py-3 font-reading text-reading">{settings.sample}</p>
    </>
  );
}
