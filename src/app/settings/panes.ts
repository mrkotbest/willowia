import { PaletteIcon, UserRoundIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const PANES = ['look', 'profile'] as const;

export type Pane = (typeof PANES)[number];

export const PANE_ICONS: Record<Pane, LucideIcon> = { look: PaletteIcon, profile: UserRoundIcon };

export function isPane(name: string): name is Pane {
  return PANES.some(function matches(pane: Pane): boolean {
    return pane === name;
  });
}
