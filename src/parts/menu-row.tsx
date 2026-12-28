'use client';

import { Menu } from '@base-ui/react/menu';
import { cn } from 'cn';
import type { LucideIcon } from 'lucide-react';
import { rowLook } from './row-look.ts';

interface Properties {
  icon: LucideIcon;
  name: string;
  // The keys that do the same without the menu.
  keys?: string;
  disabled?: boolean;
  onChoose: () => void;
}

export function MenuRow({ icon: Icon, name, keys, disabled, onChoose }: Properties) {
  return (
    <Menu.Item disabled={disabled} onClick={onChoose} className={cn(rowLook, 'pr-1.5')}>
      <Icon />
      <span className="flex-1">{name}</span>
      {keys !== undefined && <span className="pl-4 text-xs text-muted-foreground pointer-coarse:hidden">{keys}</span>}
    </Menu.Item>
  );
}
