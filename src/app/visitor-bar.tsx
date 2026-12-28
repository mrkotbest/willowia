import { cn } from 'cn';
import { Logo } from '../parts/logo.tsx';
import { readTexts } from '../settings/settings.ts';
import { settings as english } from '../texts/en/settings.ts';
import { settings as russian } from '../texts/ru/settings.ts';
import { LanguageMenu } from './settings/language-menu.tsx';
import { ThemeMenu } from './settings/theme-menu.tsx';

// The top of the pages one sees without signing in.
export async function VisitorBar({ className }: { className?: string }) {
  const texts = await readTexts({ en: english, ru: russian });

  return (
    <header className={cn('flex h-16 shrink-0 items-center gap-1 *:first:mr-auto', className)}>
      <Logo />
      <LanguageMenu texts={texts} />
      <ThemeMenu texts={texts} />
    </header>
  );
}
