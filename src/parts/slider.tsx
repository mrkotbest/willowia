'use client';

import { Slider as Base } from '@base-ui/react/slider';

interface Properties {
  name: string;
  least: number;
  most: number;
  value: number;
  // What the value means, read out and shown beside the slider.
  shown: string;
  onChoose: (value: number) => void;
}

export function Slider({ name, least, most, value, shown, onChoose }: Properties) {
  function say(): string {
    return shown;
  }

  return (
    <div className="flex w-56 items-center gap-3 max-sm:w-full">
      <Base.Root min={least} max={most} value={value} onValueChange={onChoose} thumbAlignment="edge" className="w-full">
        <Base.Control className="flex min-h-7 touch-none items-center select-none pointer-coarse:min-h-10">
          <Base.Track className="h-1 w-full rounded-full bg-muted">
            <Base.Indicator className="rounded-full bg-primary" />
            <Base.Thumb aria-label={name} getAriaValueText={say} className="size-3 rounded-full border border-ring bg-white transition-shadow after:absolute after:-inset-2 hover:ring-3 hover:ring-ring/50 has-focus-visible:ring-3 has-focus-visible:ring-ring" />
          </Base.Track>
        </Base.Control>
      </Base.Root>
      <span aria-hidden="true" className="w-7 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{shown}</span>
    </div>
  );
}
