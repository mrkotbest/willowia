import type { ReactNode } from 'react';
import { Logo } from '../parts/logo.tsx';
import { Settings } from './settings/settings.tsx';

export function AuthorPage({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-7xl flex-col px-5 sm:px-8">
      <header className="flex h-16 shrink-0 items-center justify-between">
        <Logo />
        <Settings />
      </header>
      <main className="flex max-w-3xl flex-1 flex-col gap-8 py-10">{children}</main>
    </div>
  );
}
