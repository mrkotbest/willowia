import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { readChoices, readTexts } from '../settings/settings.ts';
import { INTERFACE } from '../texts/interface.ts';
import './globals.css';
import { Root } from './root.tsx';

export const metadata: Metadata = { title: 'Willowia' };

export default async function Layout({ children }: { children: ReactNode }) {
  return <Root saved={await readChoices()} texts={await readTexts(INTERFACE)}>{children}</Root>;
}
