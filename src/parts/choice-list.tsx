'use client';

import { Select } from '@base-ui/react/select';
import { cn } from 'cn';
import { CheckIcon, ChevronDownIcon } from 'lucide-react';
import type { Choice } from './choice.ts';
import { fieldLook } from './field-look.ts';
import { popupLook } from './popup-look.ts';
import { rowLook } from './row-look.ts';

interface Properties<Value extends string> {
  name: string;
  choices: Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
  className?: string;
}

// A field that opens a list and always holds one of its rows.
export function ChoiceList<Value extends string>({ name, choices, value, onChoose, className }: Properties<Value>) {
  const chosen = choices.find(function matches(choice): boolean {
    return choice.value === value;
  });

  function change(next: Value | null): void {
    if (next !== null)
      onChoose(next);
  }

  return (
    <Select.Root value={value} onValueChange={change}>
      <Select.Trigger aria-label={name} className={cn(fieldLook, 'flex items-center justify-between gap-1.5 pr-2 select-none [&_svg]:size-4 [&_svg]:shrink-0', className)}>
        <Select.Value lang={chosen?.language} className={cn('flex min-w-0 items-center gap-1.5', chosen?.className)}>
          {chosen?.icon && <chosen.icon />}
          {chosen?.name}
        </Select.Value>
        <Select.Icon render={<ChevronDownIcon className="text-muted-foreground" />} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={4} align="start" alignItemWithTrigger={false} className="z-50">
          <Select.Popup className={cn(popupLook, 'w-(--anchor-width) min-w-36')}>
            <Select.List>
              {choices.map(function draw({ value: own, name: words, icon: Icon, language, nested, className: look }) {
                return (
                  <Select.Item key={own} value={own} lang={language} className={cn(rowLook, nested && 'pl-6', look)}>
                    {Icon && <Icon />}
                    <Select.ItemText>{words}</Select.ItemText>
                    <Select.ItemIndicator className="absolute right-2">
                      <CheckIcon />
                    </Select.ItemIndicator>
                  </Select.Item>
                );
              })}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
