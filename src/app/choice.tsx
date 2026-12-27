'use client';

import { startTransition, useId, useOptimistic, useSyncExternalStore } from 'react';
import type { ChangeEvent } from 'react';
import { log } from '../log.ts';

interface Option {
  value: string;
  name: string;
  language?: string;
}

interface Properties {
  label: string;
  options: Option[];
  value: string;
  choose: (value: string) => Promise<void>;
}

export function Choice({ label, options, value, choose }: Properties) {
  const id: string = useId();
  const [shown, show] = useOptimistic(value);

  // Before the page has its scripts a choice would go unnoticed.
  const ready: boolean = useSyncExternalStore(subscribe, isInBrowser, isOnServer);

  function change(event: ChangeEvent<HTMLSelectElement>): void {
    const next: string = event.target.value;

    startTransition(async function save(): Promise<void> {
      show(next);

      try {
        await choose(next);
      } catch (error) {
        log.error('The choice was not saved, so the previous one is shown again', error);
      }
    });
  }

  return (
    <div className="choice">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={shown} disabled={!ready} onChange={change}>
        {options.map(function draw(option: Option) {
          return <option key={option.value} value={option.value} lang={option.language}>{option.name}</option>;
        })}
      </select>
    </div>
  );
}

function subscribe(): () => void {
  return function unsubscribe(): void {};
}

function isInBrowser(): boolean {
  return true;
}

function isOnServer(): boolean {
  return false;
}
