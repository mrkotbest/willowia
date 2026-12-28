'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cn } from 'cn';
import type { ReactNode } from 'react';
import type { Choice } from './choice.ts';
import { Tooltip } from './tooltip.tsx';

interface Properties<Value extends string> {
  name: string;
  choices: Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
  className?: string;
  itemClassName: string;
  // The windows in which the buttons show their names, as a media query.
  named?: string;
  draw: (choice: Choice<Value>) => ReactNode;
}

// A row of buttons of which one is always pressed: pressing it again changes nothing.
export function Toggles<Value extends string>({ name, choices, value, onChoose, className, itemClassName, named, draw }: Properties<Value>) {
  function change([next]: Value[]): void {
    if (next !== undefined)
      onChoose(next);
  }

  return (
    <ToggleGroup aria-label={name} value={[value]} onValueChange={change} className={cn('flex w-fit items-center', className)}>
      {choices.map(function drawItem(choice) {
        return (
          <Tooltip key={choice.value} words={choice.name} needless={named}>
            <Toggle value={choice.value} aria-label={choice.name} className={cn('group inline-flex h-8 shrink-0 items-center justify-center text-sm font-medium whitespace-nowrap transition-colors outline-none hover:bg-muted aria-pressed:bg-primary/12 aria-pressed:text-primary pointer-coarse:h-10', itemClassName)}>
              {draw(choice)}
            </Toggle>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
