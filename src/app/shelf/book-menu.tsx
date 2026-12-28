'use client';

import { ImageIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties extends Pick<ComponentProps<typeof MenuButton>, 'className' | 'kind' | 'ref'> {
  name: string;
  onSetUp: () => void;
}

export function BookMenu({ name, onSetUp, ...button }: Properties) {
  const { shelf, site } = useTexts();

  return (
    <MenuButton name={fill(site.actions, { name })} {...button}>
      <MenuRow icon={ImageIcon} name={shelf.setUp} onChoose={onSetUp} />
    </MenuButton>
  );
}
