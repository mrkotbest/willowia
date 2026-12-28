'use client';

import type { Profile } from '../../sign-in/profile.ts';
import { LookPane } from './look-pane.tsx';
import type { PaneId } from './panes.ts';
import { ProfilePane } from './profile-pane.tsx';

interface Properties {
  pane: PaneId;
  profile: Profile;
}

export function GeneralPane({ pane, profile }: Properties) {
  return pane === 'profile' ? <ProfilePane profile={profile} /> : <LookPane />;
}
