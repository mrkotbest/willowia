import { cn } from 'cn';
import { Logo } from '../parts/logo.tsx';
import { LanguageMenu } from './settings/language-menu.tsx';
import { ThemeMenu } from './settings/theme-menu.tsx';

// The top of the pages one sees without signing in.
export function VisitorBar({ className }: { className?: string }) {
  return (
    <header className={cn('flex h-16 shrink-0 items-center gap-1 *:first:mr-auto', className)}>
      <Logo to="/" />
      <LanguageMenu />
      <ThemeMenu />
    </header>
  );
}
