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
  // Whether it deletes something.
  destructive?: boolean;
  onChoose: () => void;
}

export function MenuRow({ icon: Icon, name, keys, disabled, destructive = false, onChoose }: Properties) {
  return (
    <Menu.Item disabled={disabled} onClick={onChoose} className={cn(rowLook, 'pr-1.5', destructive && 'text-destructive data-highlighted:bg-destructive/10 dark:data-highlighted:bg-destructive/20')}>
      <Icon />
      <span className="flex-1">{name}</span>
      {keys !== undefined && <span className="pl-4 text-xs text-muted-foreground pointer-coarse:hidden">{keys}</span>}
    </Menu.Item>
  );
}
