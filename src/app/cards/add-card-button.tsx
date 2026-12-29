'use client';

import { PlusIcon } from 'lucide-react';
import { ReadyButton } from '../../parts/ready-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties {
  // By which the focus finds it.
  id?: string;
  kind: 'main' | 'outline';
  onClick: () => void;
}

// Makes a card in the open section.
export function AddCardButton({ id, kind, onClick }: Properties) {
  const { card } = useTexts();

  return (
    <ReadyButton id={id} kind={kind} onClick={onClick}>
      <PlusIcon />
      {card.card}
    </ReadyButton>
  );
}
