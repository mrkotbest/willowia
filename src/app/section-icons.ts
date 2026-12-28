import { BookAIcon, MapPinIcon, PackageIcon, RouteIcon, ShapesIcon, StickyNoteIcon, UsersIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Icon } from '../books/section.ts';

export const SECTION_ICONS: Record<Icon, LucideIcon> = {
  people: UsersIcon,
  route: RouteIcon,
  dictionary: BookAIcon,
  notes: StickyNoteIcon,
  places: MapPinIcon,
  things: PackageIcon,
  shapes: ShapesIcon,
};
