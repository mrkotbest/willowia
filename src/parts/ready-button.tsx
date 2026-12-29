'use client';

import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { Button } from './button.tsx';
import { useReady } from './use-ready.ts';

// A button that waits for the scripts of the page, as a press before them would go unnoticed. It does not fade while it waits.
export function ReadyButton({ className, ...properties }: Omit<ComponentProps<typeof Button>, 'disabled'>) {
  const ready: boolean = useReady();

  return <Button disabled={!ready} className={cn('disabled:opacity-100', className)} {...properties} />;
}
