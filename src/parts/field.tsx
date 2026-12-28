import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { fieldLook } from './field-look.ts';

export function Field(properties: Omit<ComponentProps<'input'>, 'className'>) {
  return <input className={cn(fieldLook, 'w-full')} {...properties} />;
}
