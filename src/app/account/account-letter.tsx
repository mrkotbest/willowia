'use client';

import { Menu } from '@base-ui/react/menu';
import { Button } from '../../parts/button.tsx';
import { Tooltip } from '../../parts/tooltip.tsx';
import { useReady } from '../../parts/use-ready.ts';
import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AccountMenu } from './account-menu.tsx';
import { AuthorLetter } from './author-letter.tsx';

// The menu of the author at the top of a page.
export function AccountLetter({ profile }: { profile: Profile }) {
  const { site } = useTexts();
  const ready: boolean = useReady();

  return (
    <AccountMenu>
      <Tooltip words={site.account}>
        <Menu.Trigger render={<Button kind="quiet" size="icon" />} disabled={!ready} className="rounded-full focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-100">
          <AuthorLetter profile={profile} />
          <span className="sr-only">{site.account}</span>
        </Menu.Trigger>
      </Tooltip>
    </AccountMenu>
  );
}
