'use client';

import type { Choice } from '../../parts/choice.ts';
import { Toggles } from '../../parts/toggles.tsx';
import type { Choices } from '../../settings/choices.ts';
import { useSetting } from '../../settings/use-setting.ts';
import { offerThemes } from './offers.ts';
import type { Texts } from './offers.ts';

const ITEM: string = 'gap-1 border border-input px-2 not-first:-ml-px first:rounded-l-lg last:rounded-r-lg focus-visible:z-10 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:flex-1 [&_svg]:size-4';

// From this width on the names stand beside the icons.
const NAMED: string = '(min-width: 40rem)';

export function ThemeToggles({ texts }: { texts: Texts }) {
  const [theme, chooseTheme] = useSetting('theme');

  return <Toggles name={texts.theme} choices={offerThemes(texts.themes)} value={theme} onChoose={chooseTheme} className="max-sm:w-full" itemClassName={ITEM} named={NAMED} draw={draw} />;
}

function draw({ name, icon: Icon }: Choice<Choices['theme']>) {
  return (
    <>
      {Icon && <Icon />}
      <span className="max-sm:hidden">{name}</span>
    </>
  );
}
