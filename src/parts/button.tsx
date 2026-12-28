'use client';

import { Button as Base } from '@base-ui/react/button';
import type { VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { buttonLook } from './button-look.ts';

interface Properties extends Base.Props, VariantProps<typeof buttonLook> {
  className?: string;
}

export function Button({ kind, size, className, ...properties }: Properties) {
  return <Base className={cn(buttonLook({ kind, size }), className)} {...properties} />;
}
