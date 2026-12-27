'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

// Waits for the answer, so that a double click does not send the form twice.
export function Submit({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();

  return <button type="submit" disabled={pending}>{children}</button>;
}
