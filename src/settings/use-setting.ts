'use client';

import { createContext, useContext } from 'react';
import type { Choices, Setting } from './choices.ts';

interface Settings {
  choices: Choices;
  choose<Name extends Setting>(this: void, name: Name, value: Choices[Name]): void;
}

export const SettingsContext = createContext<Settings | undefined>(undefined);

export function useSetting<Name extends Setting>(name: Name): [Choices[Name], (value: Choices[Name]) => void] {
  const settings = useContext(SettingsContext);

  if (settings === undefined)
    throw new Error('The settings are known only inside the root of the page');

  const { choices, choose } = settings;

  function chooseThis(value: Choices[Name]): void {
    choose(name, value);
  }

  return [choices[name], chooseThis];
}
