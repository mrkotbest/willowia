import type { ReactNode } from 'react';
import { Logo } from '../../../parts/logo.tsx';
import { requireProfile } from '../../../sign-in/profile.ts';
import { AccountLetter } from '../../account/account-letter.tsx';
import { FailureStrip } from '../../failure-strip.tsx';
import { FreshPages } from '../../fresh-pages.tsx';
import { ShelfSettings } from '../../shelf/shelf-settings.tsx';
import { SiteFooter } from '../../site-footer.tsx';

export default async function Layout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();

  return (
    <div className="min-h-dvh bg-sidebar">
      <FailureStrip />
      <FreshPages />
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
        <header className="flex h-16 shrink-0 items-center justify-between">
          <Logo to="/books" />
          <AccountLetter profile={profile} />
        </header>
        <main id="content" tabIndex={-1} className="flex flex-1 flex-col gap-10 pt-4 pb-10 outline-none">{children}</main>
        <SiteFooter />
      </div>
      <ShelfSettings profile={profile} />
    </div>
  );
}
