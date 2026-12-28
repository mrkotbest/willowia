'use client';

import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import type { Choice } from './choice.ts';
import { MenuButton } from './menu-button.tsx';
import { MenuChoices } from './menu-choices.tsx';

interface Properties<Value extends string> extends Pick<ComponentProps<typeof MenuButton>, 'name'> {
  icon: LucideIcon;
  choices: Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
}

export function ChoiceMenu<Value extends string>({ name, icon, choices, value, onChoose }: Properties<Value>) {
  return (
    <MenuButton name={name} icon={icon}>
      <MenuChoices choices={choices} value={value} onChoose={onChoose} />
    </MenuButton>
  );
}
