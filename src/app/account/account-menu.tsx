'use client';

import { Menu } from '@base-ui/react/menu';
import { LogOutIcon, SettingsIcon, SunIcon } from 'lucide-react';
import { startTransition } from 'react';
import type { ReactElement } from 'react';
import { MenuChoices } from '../../parts/menu-choices.tsx';
import { MenuLine } from '../../parts/menu-line.tsx';
import { MenuPopup } from '../../parts/menu-popup.tsx';
import type { MenuPlace } from '../../parts/menu-popup.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { Submenu } from '../../parts/submenu.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { offerThemes } from '../settings/offers.ts';
import { openPane } from '../settings/pane-address.ts';
import type { PaneId } from '../settings/panes.ts';
import { useSignOut } from './use-sign-out.ts';

interface Properties extends MenuPlace {
  // What opens it, looking as the place wants it.
  children: ReactElement;
  onOpenPane?: (pane: PaneId) => void;
}

// Everything about the author in one place.
export function AccountMenu({ side, onOpenPane = openPane, children }: Properties) {
  const { settings } = useTexts();
  const [theme, chooseTheme] = useSetting('theme');
  const signOut = useSignOut();

  function openSettings(): void {
    onOpenPane('look');
  }

  function goOut(): void {
    startTransition(signOut);
  }

  return (
    <Menu.Root>
      {children}
      <MenuPopup side={side} className="min-w-56">
        <MenuRow icon={SettingsIcon} name={settings.heading} onChoose={openSettings} />
        <Submenu icon={SunIcon} name={settings.theme}>
          <MenuChoices choices={offerThemes(settings.themes)} value={theme} onChoose={chooseTheme} />
        </Submenu>
        <MenuLine />
        <MenuRow icon={LogOutIcon} name={settings.signOut} onChoose={goOut} />
      </MenuPopup>
    </Menu.Root>
  );
}
