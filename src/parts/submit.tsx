'use client';

import type { ComponentProps } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from './button.tsx';

// Waits for the answer, so that a double click does not send the form twice.
export function Submit(properties: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();

  return <Button type="submit" disabled={pending} {...properties} />;
}
