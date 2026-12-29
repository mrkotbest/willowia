'use client';

import type { OpenBook } from '../../books/book.ts';
import { without } from '../../books/by-id.ts';
import type { Drawing } from '../../books/drawings.ts';
import { moveBeside, sectionsInOrder } from '../../books/order.ts';
import type { SectionOrder, Side } from '../../books/order.ts';
import type { Section, SectionChange } from '../../books/section.ts';
import { useKept } from '../../parts/use-kept.ts';
import { useTexts } from '../../texts/use-texts.ts';
import * as actions from '../books/actions.ts';
import { useTrash } from '../trash/use-trash.ts';
import { useSectionLeave } from './use-section-leave.ts';

interface BookChanges {
  book: OpenBook;
  renameBook(this: void, name: string): void;
  chooseDrawing(this: void, drawing: Drawing): void;
  addSection(this: void, name: string): void;
  changeSection(this: void, id: string, change: SectionChange): void;
  moveSection(this: void, id: string, neighbour: string, side: Side): void;
  orderSections(this: void, order: SectionOrder): void;
  // Leaves the open page once the section is in the trash, if that page would show nothing any more.
  removeSection(this: void, section: Section): void;
}

// Every change shows at once, as the server will have it a moment later. The page of a card tells which section it stands in.
export function useBookChanges(saved: OpenBook, cardSection: string | undefined): BookChanges {
  const { site } = useTexts();
  const { remove } = useTrash();
  const [book, change] = useKept(saved, site.notSaved);
  const leave = useSectionLeave(book, cardSection);

  function renameBook(name: string): void {
    change(function predict(current) {
      return { ...current, name };
    }, function keep() {
      return actions.renameBook(book.id, name);
    });
  }

  function chooseDrawing(drawing: Drawing): void {
    change(function predict(current) {
      return { ...current, drawing };
    }, function keep() {
      return actions.chooseDrawing(book.id, drawing);
    });
  }

  function addSection(name: string): void {
    change(function predict(current) {
      // The server makes the identifiers, so until it answers this one leads nowhere.
      const added: Section = { id: `new ${current.sections.length}`, name, mark: null, icon: 'shapes', look: 'slips', order: 'hand', headings: [], cards: 0 };

      return { ...current, sections: sectionsInOrder([...current.sections, added], current.order) };
    }, function keep() {
      return actions.addSection(book.id, name);
    });
  }

  function changeSection(id: string, changed: SectionChange): void {
    change(function predict(current) {
      const sections = current.sections.map(function put(section: Section): Section {
        return section.id === id ? { ...section, ...changed } : section;
      });

      return { ...current, sections: sectionsInOrder(sections, current.order) };
    }, function keep() {
      return actions.changeSection(book.id, id, changed);
    });
  }

  function moveSection(id: string, neighbour: string, side: Side): void {
    change(function predict(current) {
      return { ...current, order: 'hand', sections: moveBeside(current.sections, id, neighbour, side) };
    }, function keep() {
      return actions.moveSection(book.id, id, neighbour, side);
    });
  }

  function orderSections(order: SectionOrder): void {
    change(function predict(current) {
      // The browser does not know the order by hand while another one is shown; it comes with the answer.
      return { ...current, order, sections: sectionsInOrder(current.sections, order) };
    }, function keep() {
      return actions.orderSections(book.id, order);
    });
  }

  function removeSection({ id, name }: Section): void {
    change(function predict(current) {
      return { ...current, sections: without(current.sections, id) };
    }, function keep() {
      return remove({ kind: 'section', book: book.id, id, name }, leave);
    });
  }

  return { book, renameBook, chooseDrawing, addSection, changeSection, moveSection, orderSections, removeSection };
}
