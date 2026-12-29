'use client';

import { Component } from 'react';
import type { ReactNode } from 'react';
import { log } from '../../../log.ts';

interface Properties {
  // What stands in the place of a text that failed.
  fallback?: ReactNode;
  onFail?: () => void;
  children: ReactNode;
}

interface State {
  failed: boolean;
}

// Only a class can catch what fails while a text is drawn; the rest of the page goes on without it.
// A boundary made anew, for a changed text, tries again, so a failed text does not stay failed once it is different.
export class TextBoundary extends Component<Properties, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error): void {
    log.error('A text was not drawn', error);
    this.props.onFail?.();
  }

  render(): ReactNode {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
