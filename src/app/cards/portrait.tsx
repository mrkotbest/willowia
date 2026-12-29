import { cn } from 'cn';

const LETTERS = new Intl.Segmenter();

// Stands where a picture will, until a card has one: the first letter of its name on a soft ground.
export function Portrait({ name, className }: { name: string; className?: string }) {
  const letter: string = LETTERS.segment(name.trim()).containing(0)?.segment.toUpperCase() ?? '';

  return (
    <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br from-muted to-[color-mix(in_oklab,var(--color-glow)_45%,var(--color-muted))] font-semibold text-primary/55 inset-ring-1 inset-ring-foreground/10 select-none', className)}>
      {letter}
    </span>
  );
}
