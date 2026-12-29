'use client';

import { ImageIcon, Trash2Icon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuLine } from '../../parts/menu-line.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties extends Pick<ComponentProps<typeof MenuButton>, 'className' | 'id' | 'kind' | 'ref'> {
  name: string;
  onSetUp: () => void;
  onDelete: () => void;
}

export function BookMenu({ name, onSetUp, onDelete, ...button }: Properties) {
  const { shelf, site, trash } = useTexts();

  return (
    <MenuButton name={fill(site.actions, { name })} {...button}>
      <MenuRow icon={ImageIcon} name={shelf.setUp} onChoose={onSetUp} />
      <MenuLine />
      <MenuRow icon={Trash2Icon} name={trash.delete} destructive onChoose={onDelete} />
    </MenuButton>
  );
}
