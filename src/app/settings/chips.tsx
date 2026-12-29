'use client';

import { XIcon } from 'lucide-react';
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent, KeyboardEvent } from 'react';
import { isSameName, toLine } from '../../books/names.ts';
import { Field } from '../../parts/field.tsx';
import { IconButton } from '../../parts/icon-button.tsx';
import { warn } from '../../parts/notify.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties {
  // Names the list.
  name: string;
  items: string[];
  // How many it can hold, and how long one of them can be.
  most: number;
  longest: number;
  onChange: (items: string[]) => void;
}

// A list of short names, each of which can be taken off, and a field that adds one at the end.
// A name that is typed is not lost when the settings close in any way.
export function Chips({ name, items, most, longest, onChange }: Properties) {
  const { settings } = useTexts();
  const label: string = useId();
  const [typed, type] = useState<string>('');
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // What stands in the field, read when the settings close; it is added once, whether the field is left or the settings close first.
  const held = useRef<string>('');
  // Which cross gets the focus once a chip is gone, counted after the removal; below 0 the field gets it.
  const next = useRef<number | undefined>(undefined);

  useLayoutEffect(function hold(): void {
    const place: number | undefined = next.current;

    if (place === undefined)
      return;

    next.current = undefined;
    (list.current?.querySelectorAll('button')[place] ?? field.current)?.focus();
  }, [items]);

  const addLast = useEffectEvent(function finish(): void {
    add(true);
  });

  useEffect(function watchClosing() {
    return function close(): void {
      addLast();
    };
  }, []);

  // With the settings closing there is nobody left to be told that the name was there already. Tells whether the name was added.
  function add(closing: boolean): boolean {
    const wanted: string = toLine(held.current);

    held.current = '';
    type('');

    if (wanted === '')
      return false;

    if (items.some(function isSame(item: string): boolean {
      return isSameName(item, wanted);
    })) {
      if (!closing)
        warn(fill(settings.listed, { name: wanted }));

      return false;
    }

    onChange([...items, wanted]);

    return true;
  }

  // In Safari the focus leaves the field as soon as the settings begin to close, while they still show.
  function leave({ target }: FocusEvent<HTMLInputElement>): void {
    add(target.closest('[data-closed]') !== null);
  }

  function remove(place: number): void {
    const rest: string[] = items.toSpliced(place, 1);

    next.current = place < rest.length ? place : place - 1;
    onChange(rest);
  }

  function change({ target }: ChangeEvent<HTMLInputElement>): void {
    held.current = target.value;
    type(target.value);
  }

  function press(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') {
      event.preventDefault();

      // The field goes with the last place there is, and the focus with it.
      if (add(false) && items.length + 1 >= most)
        next.current = items.length;
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span id={label} className="text-sm text-muted-foreground">{name}</span>
      <div className="flex flex-wrap items-center gap-2">
        <ul ref={list} aria-labelledby={label} className="contents">
          {items.map(function draw(item: string, place: number) {
            function take(): void {
              remove(place);
            }

            return (
              <li key={item} className="flex h-8 max-w-full items-center gap-1 rounded-lg bg-muted pr-1 pl-2.5 text-sm">
                <span className="truncate">{item}</span>
                <IconButton icon={XIcon} name={fill(settings.remove, { name: item })} size="tinyIcon" onClick={take} className="text-muted-foreground" />
              </li>
            );
          })}
        </ul>
        {items.length < most && (
          <div className="w-32">
            <Field ref={field} aria-label={settings.add} placeholder={settings.add} value={typed} maxLength={longest} autoComplete="off" onChange={change} onBlur={leave} onKeyDown={press} />
          </div>
        )}
      </div>
    </div>
  );
}
