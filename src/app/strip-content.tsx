'use client';

import { CircleAlertIcon } from 'lucide-react';
import { useCallback, useLayoutEffect, useRef } from 'react';
import { buttonLook } from '../parts/button-look.ts';
import { Button } from '../parts/button.tsx';
import { useTexts } from '../texts/use-texts.ts';
import { saveAgain } from './card/saving/keepers.ts';
import type { Failure } from './card/saving/keepers.ts';

interface Properties {
  failure: Failure;
}

export function StripContent({ failure }: Properties) {
  const { site } = useTexts();
  const strip = useRef<HTMLDivElement>(null);
  const held = useRef<boolean>(false);

  // The strip goes away together with the button that has the focus. The cleanup of an unmounting component runs while its elements are still there.
  useLayoutEffect(function hold() {
    const { current } = strip;

    return function leave(): void {
      if (current?.contains(document.activeElement))
        document.getElementById('content')?.focus();
    };
  }, []);

  // Sign in and Try again replace each other, and the focus goes to the new one.
  const control = useCallback(function control(element: HTMLElement | null) {
    if (element === null)
      return undefined;

    if (held.current) {
      held.current = false;
      element.focus();
    }

    return function release(): void {
      held.current = document.activeElement === element;
    };
  }, []);

  return (
    <div ref={strip} role="alert" className="flex shrink-0 items-center gap-2 border-b border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      <CircleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
      <p className="min-w-0 flex-1">{failure === 'signedOut' ? site.signedOut : site.unsaved}</p>
      {/* The sign-in opens in a window of its own, because the words are only on this page. They are saved when she is back. */}
      {failure === 'signedOut'
        ? <a ref={control} href="/sign-in" target="_blank" className={buttonLook({ kind: 'outline', size: 'small' })}>{site.signIn}</a>
        : <Button ref={control} kind="outline" size="small" onClick={saveAgain}>{site.again}</Button>}
    </div>
  );
}
