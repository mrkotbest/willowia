'use client';

import type { Book } from '../../books/book.ts';
import type { Profile } from '../../sign-in/profile.ts';
import { AccountRow } from '../account/account-row.tsx';
import { openPane } from '../settings/pane-address.ts';
import type { PaneId } from '../settings/panes.ts';
import { BookSwitch } from './book-switch.tsx';
import { SectionGroup } from './section-group.tsx';
import { TrashButton } from './trash-button.tsx';

interface Properties {
  others: Book[];
  profile: Profile;
  onOpenTrash: () => void;
  // Called when something in it takes the author elsewhere, which on a phone takes the tree away.
  onLeave: () => void;
}

// What a book holds, and the ways out of it.
export function Tree({ others, profile, onOpenTrash, onLeave }: Properties) {
  function openSettings(pane: PaneId): void {
    onLeave();
    openPane(pane);
  }

  function openTrash(): void {
    onLeave();
    onOpenTrash();
  }

  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <BookSwitch others={others} onOpenPane={openSettings} />
      {/* Wider than what it holds, so that its edge does not cut the ring of a field. */}
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1">
        <SectionGroup onOpenPane={openSettings} onLeave={onLeave} />
      </div>
      <TrashButton onClick={openTrash} />
      <AccountRow profile={profile} onOpenPane={openSettings} />
    </div>
  );
}
