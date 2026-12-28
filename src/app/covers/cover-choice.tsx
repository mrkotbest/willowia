'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { DRAWINGS } from '../../books/drawings.ts';
import type { Drawing } from '../../books/drawings.ts';
import { Tooltip } from '../../parts/tooltip.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { CoverGround } from './cover-ground.tsx';
import { Cover } from './cover.tsx';

interface Properties {
  name: string;
  drawing: Drawing;
  onChoose: (drawing: Drawing) => void;
}

const TILE: string = 'relative block aspect-2/3 w-12 cursor-pointer overflow-hidden rounded-[3px] ring-1 ring-foreground/10 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring data-checked:ring-2 data-checked:ring-primary data-checked:ring-offset-2 data-checked:ring-offset-popover';

// The cover as it will look, and the drawings to choose from.
export function CoverChoice({ name, drawing, onChoose }: Properties) {
  const { shelf } = useTexts();

  return (
    <div className="flex gap-5 max-sm:flex-col">
      <Cover name={name} drawing={drawing} className="w-36 shrink-0 self-start shadow-md" />
      <RadioGroup aria-label={shelf.drawing} value={drawing} onValueChange={onChoose} className="flex min-w-0 flex-1 flex-wrap content-start gap-3">
        {DRAWINGS.map(function offer(value: Drawing) {
          return (
            <Tooltip key={value} words={shelf.drawings[value]}>
              <Radio.Root value={value} aria-label={shelf.drawings[value]} className={TILE}>
                <CoverGround drawing={value} />
              </Radio.Root>
            </Tooltip>
          );
        })}
      </RadioGroup>
    </div>
  );
}
