import { cn } from 'cn';
import type { Profile } from '../../sign-in/profile.ts';

interface Properties {
  profile: Profile;
  className?: string;
}

// Stands for the author, who has no picture here.
export function AuthorLetter({ profile: { name, email }, className }: Properties) {
  return <span aria-hidden="true" className={cn('grid size-6 shrink-0 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary uppercase', className)}>{(name ?? email).slice(0, 1)}</span>;
}
