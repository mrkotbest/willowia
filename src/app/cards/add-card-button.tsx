'use client';

import { PlusIcon } from 'lucide-react';
import { ReadyButton } from '../../parts/ready-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties {
  kind: 'main' | 'outline';
  onClick: () => void;
}

// Makes a card in the open section.
export function AddCardButton({ kind, onClick }: Properties) {
  const { card } = useTexts();

  return (
    <ReadyButton kind={kind} onClick={onClick}>
      <PlusIcon />
      {card.card}
    </ReadyButton>
  );
}
