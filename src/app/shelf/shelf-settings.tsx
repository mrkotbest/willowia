'use client';

import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { GeneralPane } from '../settings/general-pane.tsx';
import { useAskedPane } from '../settings/pane-address.ts';
import { listGeneral } from '../settings/panes.ts';
import type { PaneId } from '../settings/panes.ts';
import { SettingsWindow } from '../settings/settings-window.tsx';

// Over the shelf no book is open, so only the general settings are here. The name and cover of a book have a window of their own.
export function ShelfSettings({ profile }: { profile: Profile }) {
  const texts = useTexts();
  const asked: string | undefined = useAskedPane();

  function draw(pane: PaneId) {
    return <GeneralPane pane={pane} profile={profile} />;
  }

  return <SettingsWindow asked={asked === 'book' ? undefined : asked} groups={[listGeneral(texts)]} draw={draw} />;
}
