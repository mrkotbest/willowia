import { notFound } from 'next/navigation';
import { openBook } from '../../book/open-book.ts';
import { SectionPage } from '../../book/section-page.tsx';

// A book opens at its first section.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { sections: [first] } = await openBook((await params).id);

  return first === undefined ? notFound() : <SectionPage saved={first} />;
}
