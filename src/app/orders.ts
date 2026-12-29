import { ArrowDownAZIcon, ArrowDownWideNarrowIcon, ArrowDownZAIcon, ArrowUpDownIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SectionOrder } from '../books/order.ts';
import type { Choice } from '../parts/choice.ts';
import type { Texts } from '../texts/interface.ts';

const ORDER_ICONS: Record<SectionOrder, LucideIcon> = { hand: ArrowUpDownIcon, name: ArrowDownAZIcon, backwards: ArrowDownZAIcon, count: ArrowDownWideNarrowIcon };

// The given orders a list can stand in, for a menu or a select: those of cards, or those of sections.
export function offerOrders<Kind extends SectionOrder>(names: Texts['tree']['orders'], orders: readonly Kind[]): Choice<Kind>[] {
  return orders.map(function offer(value: Kind) {
    return { value, name: names[value], icon: ORDER_ICONS[value] };
  });
}
