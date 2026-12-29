import { cva } from 'class-variance-authority';

const BASE: string = 'inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0';

// A link takes these classes as they are, so no two of them may set the same thing.
export const buttonLook = cva(BASE, {
  variants: {
    kind: {
      main: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
      outline: 'border-border bg-background hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
      quiet: 'border-transparent hover:bg-muted aria-expanded:bg-muted dark:hover:bg-muted/50',
      secondary: 'border-transparent bg-muted hover:bg-[color-mix(in_oklch,var(--color-muted),var(--color-foreground)_5%)]',
      destructive: 'border-transparent bg-destructive/10 text-destructive hover:bg-destructive/20 dark:hover:bg-destructive/15',
    },
    size: {
      usual: 'h-8 gap-1.5 rounded-lg px-2.5 text-sm has-[>svg:first-child]:pl-2 pointer-coarse:h-10 [&_svg]:size-4',
      large: 'h-9 gap-1.5 rounded-lg px-4 text-sm pointer-coarse:h-10 [&_svg]:size-4',
      entry: 'h-11 rounded-lg px-7 text-base [&_svg]:size-4',
      icon: 'size-8 rounded-lg pointer-coarse:size-10 [&_svg]:size-4',
      small: 'h-7 gap-1.5 rounded-md px-2.5 text-sm has-[>svg:first-child]:pl-2 [&_svg]:size-3.5 pointer-coarse:h-10',
      smallIcon: 'size-7 rounded-md pointer-coarse:size-10 [&_svg]:size-4',
      // It stands in rows that are themselves no higher than a finger needs, so only the area around it grows.
      tinyIcon: 'size-6 rounded-md pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.25 [&_svg]:size-4',
    },
  },
  defaultVariants: { kind: 'main', size: 'usual' },
});
