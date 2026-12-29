'use client';

import { useMemo } from 'react';
import { LONGEST_TEXT } from '../../../books/text.ts';
import { fill } from '../../../texts/fill.ts';
import { useTexts } from '../../../texts/use-texts.ts';
import { DEEPEST } from '../../../writing/limits.ts';
import type { LimitWords } from './limits-extension.ts';

// The words that refuse a text past its limits, with the limits written as the language writes numbers.
export function useLimitWords(): LimitWords {
  const { card, language } = useTexts();

  return useMemo(function fillLimits(): LimitWords {
    return {
      tooLong: fill(card.tooLong, { most: LONGEST_TEXT.toLocaleString(language) }),
      tooDeep: fill(card.tooDeep, { most: DEEPEST.toLocaleString(language) }),
    };
  }, [card.tooLong, card.tooDeep, language]);
}
