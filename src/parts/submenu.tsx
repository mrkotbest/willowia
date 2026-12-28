'use client';

import { Menu } from '@base-ui/react/menu';
import { cn } from 'cn';
import { ChevronRightIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { popupLook } from './popup-look.ts';
import { rowLook } from './row-look.ts';

interface Properties {
  icon: LucideIcon;
  name: string;
  children: ReactNode;
}

// A row that opens more rows beside it.
export function Submenu({ icon: Icon, name, children }: Properties) {
  return (
    <Menu.SubmenuRoot>
      <Menu.SubmenuTrigger className={cn(rowLook, 'cursor-pointer pr-1.5 data-popup-open:bg-muted')}>
        <Icon />
        <span className="flex-1">{name}</span>
        <ChevronRightIcon className="text-muted-foreground" />
      </Menu.SubmenuTrigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={0} alignOffset={-4} className="z-50">
          <Menu.Popup className={cn(popupLook, 'min-w-32 shadow-lg')}>{children}</Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.SubmenuRoot>
  );
}
