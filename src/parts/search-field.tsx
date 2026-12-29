'use client';

import { cn } from 'cn';
import { SearchIcon, XIcon } from 'lucide-react';
import { useRef } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { useTexts } from '../texts/use-texts.ts';
import { fieldLook } from './field-look.ts';
import { IconButton } from './icon-button.tsx';

interface Properties {
  // Names the field for a screen reader and stands in it as the placeholder.
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const LONGEST: number = 200;

// The browser's own cross and its Escape would clear the field behind the page's back.
const PLAIN: string = 'appearance-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none';

// Centred without a transform, which the button look moves on press. Under a finger the button places itself in its row, and has to be told again.
const CROSS: string = 'absolute inset-y-0 right-1 my-auto text-muted-foreground pointer-coarse:absolute';

export function SearchField({ label, value, onChange, className }: Properties) {
  const { site } = useTexts();
  const field = useRef<HTMLInputElement>(null);

  function type(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }

  // An empty field lets Escape through to whatever lies around it.
  function press(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || value === '')
      return;

    event.preventDefault();
    event.stopPropagation();
    onChange('');
  }

  function clear(): void {
    onChange('');
    field.current?.focus();
  }

  return (
    <div className={cn('relative', className)}>
      <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input ref={field} type="search" aria-label={label} placeholder={label} value={value} maxLength={LONGEST} onChange={type} onKeyDown={press} className={cn(fieldLook, PLAIN, 'w-full pr-8 pl-8')} />
      {value !== '' && <IconButton icon={XIcon} name={site.clear} size="tinyIcon" onClick={clear} className={CROSS} />}
    </div>
  );
}
