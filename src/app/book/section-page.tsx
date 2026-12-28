'use client';

import type { Section } from '../../books/section.ts';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { PageHeader } from './page-header.tsx';
import { useBook } from './use-book.ts';

export function SectionPage({ saved }: { saved: Section }) {
  const { tree } = useTexts();
  const { book } = useBook();
  // What is changed in the tree or in the settings shows here at once.
  const { name, icon } = book.sections.find(function isOpen({ id }): boolean {
    return id === saved.id;
  }) ?? saved;

  return (
    <>
      <PageHeader title={name} />
      <EmptyNote icon={SECTION_ICONS[icon]} title={tree.empty} />
    </>
  );
}
