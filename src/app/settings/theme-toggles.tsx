'use client';

import type { Choice } from '../../parts/choice.ts';
import { Toggles } from '../../parts/toggles.tsx';
import type { Choices } from '../../settings/choices.ts';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { offerThemes } from './offers.ts';
import { segmentLook } from './segment-look.ts';

// From this width on the names stand beside the icons.
const NAMED: string = '(min-width: 40rem)';

export function ThemeToggles() {
  const { settings } = useTexts();
  const [theme, chooseTheme] = useSetting('theme');

  return <Toggles name={settings.theme} choices={offerThemes(settings.themes)} value={theme} onChoose={chooseTheme} className="max-sm:w-full" itemClassName={segmentLook} named={NAMED} draw={draw} />;
}

function draw({ name, icon: Icon }: Choice<Choices['theme']>) {
  return (
    <>
      {Icon && <Icon />}
      <span className="max-sm:hidden">{name}</span>
    </>
  );
}
