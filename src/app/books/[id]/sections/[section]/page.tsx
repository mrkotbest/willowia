import { openSection } from '../../../../book/open-book.ts';
import { SectionPage } from '../../../../book/section-page.tsx';

export default async function Page({ params }: { params: Promise<{ id: string; section: string }> }) {
  const { id, section } = await params;

  return <SectionPage saved={await openSection(id, section)} />;
}
