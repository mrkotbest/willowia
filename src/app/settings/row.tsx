import type { ReactNode } from 'react';

export function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 not-first:border-t">
      <span className="flex min-h-8 min-w-32 items-center">{name}</span>
      {children}
    </div>
  );
}
