'use client';

import { TriangleAlertIcon } from 'lucide-react';
import { useEffect } from 'react';
import { log } from '../log.ts';
import { useTexts } from '../texts/use-texts.ts';
import { Button } from './button.tsx';
import { EmptyNote } from './empty-note.tsx';

interface Properties {
  error: unknown;
  retry: () => void;
  // Whether nothing else on the page has a heading.
  heading?: boolean;
}

// Takes the place of a part of the page that did not arrive; what lies around it goes on.
export function LoadFailed({ error, retry, heading }: Properties) {
  const { site } = useTexts();

  useEffect(function report(): void {
    log.error('A part of the page did not load', error);
  }, [error]);

  return (
    <EmptyNote icon={TriangleAlertIcon} title={site.notLoaded} lead={site.notLoadedLead} heading={heading}>
      <Button kind="outline" onClick={retry}>{site.reload}</Button>
    </EmptyNote>
  );
}
