'use client';

import { Menu } from '@base-ui/react/menu';
import { cn } from 'cn';
import { CheckIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Choice } from './choice.ts';
import { IconButton } from './icon-button.tsx';
import { popupLook } from './popup-look.ts';
import { rowLook } from './row-look.ts';

interface Properties<Value extends string> {
  name: string;
  icon: LucideIcon;
  choices: Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
}

export function ChoiceMenu<Value extends string>({ name, icon, choices, value, onChoose }: Properties<Value>) {
  return (
    <Menu.Root>
      <Menu.Trigger render={<IconButton icon={icon} name={name} />} />
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={4} className="z-50">
          <Menu.Popup className={cn(popupLook, 'min-w-52')}>
            <Menu.RadioGroup value={value} onValueChange={onChoose}>
              {choices.map(function draw({ value: own, name: words, icon: Icon, language }) {
                return (
                  <Menu.RadioItem key={own} value={own} lang={language} className={rowLook}>
                    {Icon && <Icon />}
                    {words}
                    <Menu.RadioItemIndicator className="absolute right-2">
                      <CheckIcon />
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                );
              })}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
