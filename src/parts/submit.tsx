'use client';

import type { ComponentProps } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from './button.tsx';

interface Properties extends Omit<ComponentProps<typeof Button>, 'disabled' | 'type'> {
  // Whether there is enough in the form to send.
  complete?: boolean;
}

// Waits for the answer, so that a double click does not send the form twice.
export function Submit({ complete = true, ...properties }: Properties) {
  const { pending } = useFormStatus();

  return <Button type="submit" disabled={pending || !complete} {...properties} />;
}
