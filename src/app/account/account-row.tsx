'use client';

import { Menu } from '@base-ui/react/menu';
import { SettingsIcon } from 'lucide-react';
import { Button } from '../../parts/button.tsx';
import { useReady } from '../../parts/use-ready.ts';
import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import type { PaneId } from '../settings/panes.ts';
import { AccountMenu } from './account-menu.tsx';
import { AuthorLetter } from './author-letter.tsx';

interface Properties {
  profile: Profile;
  onOpenPane: (pane: PaneId) => void;
}

// The menu of the author at the foot of the tree.
export function AccountRow({ profile, onOpenPane }: Properties) {
  const { site } = useTexts();
  const ready: boolean = useReady();

  return (
    <AccountMenu side="top" onOpenPane={onOpenPane}>
      <Menu.Trigger render={<Button kind="quiet" />} disabled={!ready} className="h-10 w-full justify-start gap-2 px-2 font-normal hover:bg-sidebar-accent disabled:opacity-100">
        <AuthorLetter profile={profile} />
        <span className="min-w-0 flex-1 truncate text-left">{profile.name ?? profile.email}</span>
        <span className="sr-only">{site.account}</span>
        <SettingsIcon className="text-muted-foreground" />
      </Menu.Trigger>
    </AccountMenu>
  );
}
