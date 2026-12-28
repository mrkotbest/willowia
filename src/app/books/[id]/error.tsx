'use client';

import type { ComponentProps } from 'react';
import { LoadFailed } from '../../../parts/load-failed.tsx';
import { useTexts } from '../../../texts/use-texts.ts';
import { PageHeader } from '../../book/page-header.tsx';
import { useOpenSection } from '../../book/use-open-section.ts';

// The tree goes on beside it, and on a phone the header is the way to the tree.
export default function PageFailed(failure: ComponentProps<typeof LoadFailed>) {
  const { site } = useTexts();
  const section = useOpenSection();

  return (
    <>
      <PageHeader title={section?.name ?? site.notLoaded} />
      <LoadFailed {...failure} />
    </>
  );
}
