'use client';

import { cn } from 'cn';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from './button.tsx';
import { Tooltip } from './tooltip.tsx';
import { useReady } from './use-ready.ts';

interface Properties extends Omit<ComponentProps<typeof Button>, 'aria-label' | 'children' | 'disabled'> {
  icon: LucideIcon;
  name: string;
  // Whether what it opens has not come yet.
  waiting?: boolean;
}

export function IconButton({ icon: Icon, name, kind = 'quiet', size = 'icon', waiting = false, className, ...properties }: Properties) {
  const ready: boolean = useReady();

  // What opens a menu passes its own word on being disabled along, so ours comes last.
  return (
    <Tooltip words={name}>
      <Button {...properties} kind={kind} size={size} aria-label={name} disabled={!ready || waiting} className={cn('disabled:opacity-100', className)}>
        <Icon />
      </Button>
    </Tooltip>
  );
}
