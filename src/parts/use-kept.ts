'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { log } from '../log.ts';
import { warn } from './notify.ts';
import { announce } from './other-windows.ts';

type Predict<State> = (state: State) => State;

type Change<State> = (predict: Predict<State>, keep: () => Promise<void>) => void;

interface Pending<State> {
  predict: Predict<State>;
  // What the page had from the server when the change was kept. Whatever comes after it holds the change itself.
  keptOver?: State;
}

// Shows a change at once and keeps it on the server; one that could not be kept is taken back and said so.
// An optimistic state of React would hold up every link and every window until the server has answered.
export function useKept<State extends object>(saved: State, notSaved: string): [State, Change<State>] {
  const [pending, setPending] = useState<Pending<State>[]>([]);
  const latest = useRef<State>(saved);

  useLayoutEffect(function follow(): void {
    latest.current = saved;
  }, [saved]);

  function change(predict: Predict<State>, keep: () => Promise<void>): void {
    const made: Pending<State> = { predict };
    const known: State = latest.current;

    function replace(...next: Pending<State>[]): void {
      setPending(function put(all) {
        return all.flatMap(function stay(one) {
          return one === made ? next : one;
        });
      });
    }

    setPending(function add(all) {
      return [...listMissing(all, known), made];
    });

    keep().then(function settle(): void {
      announce();

      // Otherwise the new data, when it is being drawn already, would show with the change on top of it for a moment.
      flushSync(function mark(): void {
        replace({ predict, keptOver: latest.current });
      });
    }, function takeBack(error: unknown): void {
      log.error('A change was not saved', error);
      warn(notSaved);
      replace();
    });
  }

  return [listMissing(pending, saved).reduce(apply<State>, saved), change];
}

// The changes that what came from the server does not hold yet.
function listMissing<State>(pending: Pending<State>[], saved: State): Pending<State>[] {
  return pending.filter(function isMissing({ keptOver }): boolean {
    return keptOver === undefined || keptOver === saved;
  });
}

function apply<State>(state: State, { predict }: Pending<State>): State {
  return predict(state);
}
