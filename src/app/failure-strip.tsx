'use client';

import { useFailure } from './card/saving/keepers.ts';
import type { Failure } from './card/saving/keepers.ts';
import { StripContent } from './strip-content.tsx';

// Stands across the top of every page while something the author wrote is not saved. It moves what lies below it down.
export function FailureStrip() {
  const failure: Failure | undefined = useFailure();

  if (failure === undefined)
    return undefined;

  return <StripContent failure={failure} />;
}
