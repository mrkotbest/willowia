'use client';

import { Menu } from '@base-ui/react/menu';
import type { ReactNode } from 'react';

interface Properties {
  name: string;
  children: ReactNode;
}

export function MenuGroup({ name, children }: Properties) {
  return (
    <Menu.Group>
      <Menu.GroupLabel className="px-1.5 py-1 text-xs font-medium text-muted-foreground">{name}</Menu.GroupLabel>
      {children}
    </Menu.Group>
  );
}
