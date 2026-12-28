'use client';

import type { ComponentProps } from 'react';
import { LoadFailed } from '../../../parts/load-failed.tsx';

export default function ShelfFailed(failure: ComponentProps<typeof LoadFailed>) {
  return <LoadFailed {...failure} heading />;
}
