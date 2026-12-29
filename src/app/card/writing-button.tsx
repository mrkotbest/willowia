'use client';

import { CheckIcon, PencilIcon } from 'lucide-react';
import { ReadyButton } from '../../parts/ready-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { setWriting } from './writing-address.ts';

// One button for both states, so that the focus stays on it when the card changes from read to written.
export function WritingButton({ writing }: { writing: boolean }) {
  const { card } = useTexts();
  const Icon = writing ? CheckIcon : PencilIcon;

  function toggle(): void {
    setWriting(!writing);
  }

  return (
    <ReadyButton kind={writing ? 'main' : 'outline'} onClick={toggle}>
      <Icon aria-hidden="true" />
      {writing ? card.done : card.edit}
    </ReadyButton>
  );
}
