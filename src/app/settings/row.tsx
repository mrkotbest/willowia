import { cn } from 'cn';
import type { ReactNode } from 'react';

interface Properties {
  name: string;
  // Whether the control is too wide to stand beside its name.
  stacked?: boolean;
  children: ReactNode;
}

export function Row({ name, stacked = false, children }: Properties) {
  return (
    <div className={cn('flex gap-x-6 gap-y-2 py-3 not-first:border-t', stacked ? 'flex-col' : 'flex-wrap items-center justify-between')}>
      <span className="flex min-h-8 min-w-32 items-center">{name}</span>
      {children}
    </div>
  );
}
