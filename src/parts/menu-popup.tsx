'use client';

import { Menu } from '@base-ui/react/menu';
import { cn } from 'cn';
import type { ReactNode } from 'react';
import { popupLook } from './popup-look.ts';

export interface MenuPlace {
  side?: 'top' | 'right' | 'bottom';
  align?: 'start' | 'end';
}

interface Properties extends MenuPlace {
  className?: string;
  children: ReactNode;
}

// What a menu opens, whatever opens it.
export function MenuPopup({ side = 'bottom', align = 'end', className, children }: Properties) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} align={align} sideOffset={4} className="z-50">
        <Menu.Popup className={cn(popupLook, 'min-w-52', className)}>{children}</Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}
