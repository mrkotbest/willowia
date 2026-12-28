'use client';

import { Menu } from '@base-ui/react/menu';
import { cn } from 'cn';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { rowLook } from './row-look.ts';

interface Properties {
  to: string;
  children: ReactNode;
}

// A row that leads to another page, which can so be opened in a new tab as well.
export function MenuLink({ to, children }: Properties) {
  return <Menu.LinkItem closeOnClick render={<Link href={to} />} className={cn(rowLook, 'pr-1.5')}>{children}</Menu.LinkItem>;
}
