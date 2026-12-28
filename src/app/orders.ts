import { ArrowDownAZIcon, ArrowDownZAIcon, ArrowUpDownIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ORDERS } from '../books/order.ts';
import type { Order } from '../books/order.ts';
import type { Choice } from '../parts/choice.ts';
import type { Texts } from '../texts/interface.ts';

const ORDER_ICONS: Record<Order, LucideIcon> = { hand: ArrowUpDownIcon, name: ArrowDownAZIcon, backwards: ArrowDownZAIcon };

// The orders a list can stand in, for a menu or a select.
export function offerOrders(names: Texts['tree']['orders']): Choice<Order>[] {
  return ORDERS.map(function offer(value: Order) {
    return { value, name: names[value], icon: ORDER_ICONS[value] };
  });
}
