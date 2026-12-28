'use client';

import { Menu } from '@base-ui/react/menu';
import { EllipsisIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { IconButton } from './icon-button.tsx';
import { MenuPopup } from './menu-popup.tsx';
import type { MenuPlace } from './menu-popup.tsx';

interface Properties extends Omit<ComponentProps<typeof IconButton>, 'children' | 'icon'>, MenuPlace, Pick<ComponentProps<typeof MenuPopup>, 'children'> {
  icon?: ComponentProps<typeof IconButton>['icon'];
}

export function MenuButton({ icon = EllipsisIcon, side, align, children, ...button }: Properties) {
  return (
    <Menu.Root>
      <Menu.Trigger render={<IconButton icon={icon} {...button} />} />
      <MenuPopup side={side} align={align}>{children}</MenuPopup>
    </Menu.Root>
  );
}
