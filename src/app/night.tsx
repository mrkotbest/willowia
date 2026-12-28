import type { ReactNode } from 'react';
import { SiteFooter } from './site-footer.tsx';
import { VisitorBar } from './visitor-bar.tsx';
import { Willow } from './willow/willow.tsx';

// What a visitor sees before signing in: a sky and a willow in the wind behind the page.
export function Night({ children }: { children: ReactNode }) {
  return (
    <div className="sky relative isolate min-h-dvh">
      <Willow />
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col px-5 sm:px-8">
        {/* Branches pass behind the bar, so the ring around its buttons is at full strength here. */}
        <VisitorBar className="*:rounded-lg *:bg-background/55 *:backdrop-blur-md *:focus-visible:ring-ring" />
        {children}
        <SiteFooter />
      </div>
    </div>
  );
}
