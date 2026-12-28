import type { LucideIcon } from 'lucide-react';

export interface Choice<Value extends string> {
  value: Value;
  name: string;
  icon?: LucideIcon;
  // The language of the name, where it is not that of the page.
  language?: string;
  className?: string;
}
