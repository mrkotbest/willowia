'use client';

import { ORDERS } from '../../books/order.ts';
import type { Order } from '../../books/order.ts';
import { ICONS, LOOKS, MOST_HEADINGS } from '../../books/section.ts';
import type { Icon, Look, Section } from '../../books/section.ts';
import { LONGEST_HEADING } from '../../books/text.ts';
import type { Choice } from '../../parts/choice.ts';
import { ChoiceList } from '../../parts/choice-list.tsx';
import { Toggles } from '../../parts/toggles.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { offerOrders } from '../orders.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { Chips } from './chips.tsx';
import { NameInput } from './name-input.tsx';
import { Row } from './row.tsx';
import { segmentLook } from './segment-look.ts';

// The looks show their names in every window.
const ALWAYS: string = 'all';

export function SectionPane({ section: { id, name, mark, icon, look, order, headings } }: { section: Section }) {
  const { card, settings, site, tree } = useTexts();
  const { changeSection } = useBook();
  const icons = ICONS.map(function offer(value: Icon) {
    return { value, name: settings.icons[value], icon: SECTION_ICONS[value] };
  });
  const looks = LOOKS.map(function offer(value: Look) {
    return { value, name: settings.looks[value] };
  });

  function rename(wanted: string): void {
    changeSection(id, { name: wanted });
  }

  function chooseIcon(wanted: Icon): void {
    changeSection(id, { icon: wanted });
  }

  function chooseLook(wanted: Look): void {
    changeSection(id, { look: wanted });
  }

  function chooseOrder(wanted: Order): void {
    changeSection(id, { order: wanted });
  }

  function changeHeadings(wanted: string[]): void {
    changeSection(id, { headings: wanted });
  }

  return (
    <>
      <Row name={site.name}>
        <NameInput label={site.name} name={name} onRename={rename} />
      </Row>
      <Row name={settings.icon}>
        <Toggles name={settings.icon} choices={icons} value={icon} onChoose={chooseIcon} className="max-sm:w-full" itemClassName={segmentLook} draw={drawIcon} />
      </Row>
      <Row name={settings.cards}>
        <Toggles name={settings.cards} choices={looks} value={look} onChoose={chooseLook} className="max-sm:w-full" itemClassName={segmentLook} named={ALWAYS} draw={drawName} />
      </Row>
      {mark !== 'plot' && (
        <Row name={settings.cardOrder}>
          <ChoiceList name={settings.cardOrder} choices={offerOrders(tree.orders, ORDERS)} value={order} onChoose={chooseOrder} className="w-48 max-sm:w-full" />
        </Row>
      )}
      <Row name={settings.start} hint={settings.startHint} stacked>
        <Chips name={card.texts} items={headings} most={MOST_HEADINGS} longest={LONGEST_HEADING} onChange={changeHeadings} />
      </Row>
    </>
  );
}

function drawIcon({ icon: Shape }: Choice<Icon>) {
  return Shape && <Shape />;
}

function drawName({ name }: Choice<Look>): string {
  return name;
}
