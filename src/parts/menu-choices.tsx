'use client';

import { Menu } from '@base-ui/react/menu';
import { CheckIcon } from 'lucide-react';
import type { Choice } from './choice.ts';
import { rowLook } from './row-look.ts';

interface Properties<Value extends string> {
  choices: Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
}

// Rows of a menu of which one is always chosen.
export function MenuChoices<Value extends string>({ choices, value, onChoose }: Properties<Value>) {
  return (
    <Menu.RadioGroup value={value} onValueChange={onChoose}>
      {choices.map(function draw({ value: own, name, icon: Icon, language }) {
        return (
          <Menu.RadioItem key={own} value={own} lang={language} className={rowLook}>
            {Icon && <Icon />}
            {name}
            <Menu.RadioItemIndicator className="absolute right-2">
              <CheckIcon />
            </Menu.RadioItemIndicator>
          </Menu.RadioItem>
        );
      })}
    </Menu.RadioGroup>
  );
}
