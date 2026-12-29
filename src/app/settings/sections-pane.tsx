'use client';

import { ChevronRightIcon, PlusIcon } from 'lucide-react';
import { isIdentifier } from '../../books/identifier.ts';
import { SECTION_ORDERS } from '../../books/order.ts';
import { Button } from '../../parts/button.tsx';
import { ChoiceList } from '../../parts/choice-list.tsx';
import { NameField } from '../../parts/name-field.tsx';
import { useNaming } from '../../parts/use-naming.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { offerOrders } from '../orders.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { turnToPane } from './pane-address.ts';
import { sectionPane } from './panes.ts';
import { Row } from './row.tsx';

export function SectionsPane() {
  const { settings, tree } = useTexts();
  const { book, addSection, orderSections } = useBook();
  const { naming, home, begin, finish } = useNaming<HTMLButtonElement>(addSection);

  return (
    <>
      <Row name={settings.order}>
        <ChoiceList name={settings.order} choices={offerOrders(tree.orders, SECTION_ORDERS)} value={book.order} onChoose={orderSections} className="w-48 max-sm:w-full" />
      </Row>
      <div className="flex flex-col gap-3 border-t py-3">
        <ul className="flex flex-col gap-0.5">
          {book.sections.map(function draw({ id, name, icon }) {
            const Icon = SECTION_ICONS[icon];

            function open(): void {
              turnToPane(sectionPane(id));
            }

            return (
              <li key={id}>
                <button type="button" data-section={id} onClick={open} disabled={!isIdentifier(id)} className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:h-10">
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
        {naming && <NameField label={tree.newSection} onDone={finish} />}
        {!naming && (
          <Button ref={home} kind="outline" onClick={begin} className="self-start">
            <PlusIcon />
            {tree.newSection}
          </Button>
        )}
      </div>
    </>
  );
}
