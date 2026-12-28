import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { readChoices, readLanguage, readTexts } from '../settings/settings.ts';
import { site as english } from '../texts/en/site.ts';
import { site as russian } from '../texts/ru/site.ts';
import './globals.css';
import { Root } from './root.tsx';

export const metadata: Metadata = { title: 'Willowia' };

export default async function Layout({ children }: { children: ReactNode }) {
  const texts = await readTexts({ en: english, ru: russian });

  return <Root language={await readLanguage()} saved={await readChoices()} texts={texts}>{children}</Root>;
}
