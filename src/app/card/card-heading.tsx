'use client';

import { cn } from 'cn';
import type { Ref } from 'react';
import { useTitle } from '../cards/use-title.ts';
import { headingLook } from './heading-look.ts';

interface Properties {
  name: string;
  // Written, the name is in a field and the heading is only for a screen reader.
  hidden?: boolean;
  ref: Ref<HTMLHeadingElement>;
}

// The heading of the page of a card. The focus goes to it when the card is reached from inside the site.
export function CardHeading({ name, hidden = false, ref }: Properties) {
  const titleOf = useTitle();

  return <h1 ref={ref} tabIndex={-1} className={cn(headingLook, 'outline-none', hidden && 'sr-only')}>{titleOf(name)}</h1>;
}
