'use client';

import { Component, type ReactNode } from 'react';

type Props = { onError: () => void; children: ReactNode };
type State = { failed: boolean };

/**
 * Catches anything the canvas throws (its chunk failing to load after a redeploy, a renderer that
 * can't be created, an error inside the scene) so the room falls back to the still instead of
 * taking the whole page down with it.
 */
export class RoomErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
