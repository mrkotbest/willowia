'use client';

import type { ComponentProps } from 'react';
import { LoadFailed } from '../parts/load-failed.tsx';

// A page of which nothing arrived.
export default function PageFailed(failure: ComponentProps<typeof LoadFailed>) {
  return <main className="flex min-h-dvh"><LoadFailed {...failure} heading /></main>;
}
