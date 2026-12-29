'use client';

import { ArrowUpDownIcon } from 'lucide-react';
import { ORDERS } from '../../books/order.ts';
import type { Order } from '../../books/order.ts';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuChoices } from '../../parts/menu-choices.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { offerOrders } from '../orders.ts';

interface Properties {
  order: Order;
  onChoose: (order: Order) => void;
}

// The rule the cards of a section are shown by.
export function CardOrderMenu({ order, onChoose }: Properties) {
  const { tree } = useTexts();

  return (
    <MenuButton icon={ArrowUpDownIcon} name={tree.order}>
      <MenuChoices choices={offerOrders(tree.orders, ORDERS)} value={order} onChoose={onChoose} />
    </MenuButton>
  );
}
