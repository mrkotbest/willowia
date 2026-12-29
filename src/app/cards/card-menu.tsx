'use client';

import { Trash2Icon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties extends Pick<ComponentProps<typeof MenuButton>, 'className' | 'kind' | 'name' | 'size'> {
  onDelete: () => void;
}

// What can be done with a card, wherever it is shown.
export function CardMenu({ onDelete, ...button }: Properties) {
  const { trash } = useTexts();

  return (
    <MenuButton {...button}>
      <MenuRow icon={Trash2Icon} name={trash.delete} destructive onChoose={onDelete} />
    </MenuButton>
  );
}
