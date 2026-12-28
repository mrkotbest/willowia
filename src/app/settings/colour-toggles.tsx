'use client';

import { CheckIcon } from 'lucide-react';
import type { Choice } from '../../parts/choice.ts';
import { Toggles } from '../../parts/toggles.tsx';
import { CHOICES } from '../../settings/choices.ts';
import type { Choices } from '../../settings/choices.ts';
import { useSetting } from '../../settings/use-setting.ts';
import type { Texts } from './offers.ts';

const ITEM: string = 'w-8 rounded-full focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:w-10';

export function ColourToggles({ texts }: { texts: Texts }) {
  const [colour, chooseColour] = useSetting('colour');
  const offered = CHOICES.colour.map(function offer(value: Choices['colour']) {
    return { value, name: texts.colours[value] };
  });

  return <Toggles name={texts.colour} choices={offered} value={colour} onChoose={chooseColour} className="gap-2" itemClassName={ITEM} draw={draw} />;
}

function draw({ value }: Choice<Choices['colour']>) {
  return (
    <span data-colour={value} className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-1 ring-foreground/15">
      <CheckIcon className="size-3 opacity-0 group-aria-pressed:opacity-100" />
    </span>
  );
}
