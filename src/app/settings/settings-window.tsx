'use client';

import { SettingsIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { Dialog } from '../../parts/dialog.tsx';
import { IconButton } from '../../parts/icon-button.tsx';
import type { Profile } from '../../sign-in/profile.ts';
import { LookPane } from './look-pane.tsx';
import type { Texts } from './offers.ts';
import { PaneList } from './pane-list.tsx';
import { PaneSelect } from './pane-select.tsx';
import type { Pane } from './panes.ts';
import { ProfilePane } from './profile-pane.tsx';
import { usePane } from './use-pane.ts';

interface Properties {
  texts: Texts;
  close: string;
  privacy: string;
  profile: Profile;
}

export function SettingsWindow({ texts, close, privacy, profile }: Properties) {
  const address = usePane();
  const opener = useRef<HTMLButtonElement>(null);
  // While it closes, the window goes on showing what it showed.
  const [shown, show] = useState<Pane>(address.asked ?? 'look');

  if (address.asked !== undefined && address.asked !== shown)
    show(address.asked);

  const choice = { texts, current: shown, onChoose: address.turnTo };
  const aside = (
    <>
      <PaneList {...choice} />
      <PaneSelect {...choice} />
    </>
  );

  return (
    <>
      <IconButton ref={opener} icon={SettingsIcon} name={texts.heading} aria-haspopup="dialog" onClick={address.open} />
      <Dialog open={address.asked !== undefined} title={texts.panes[shown]} close={close} onClose={address.close} opener={opener} aside={aside} className="h-160 max-sm:inset-0 max-sm:size-full max-sm:max-h-none max-sm:translate-none max-sm:flex-col max-sm:rounded-none sm:max-w-224">
        {shown === 'look' ? <LookPane texts={texts} /> : <ProfilePane texts={texts} privacy={privacy} profile={profile} />}
      </Dialog>
    </>
  );
}
