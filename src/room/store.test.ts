import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRoomStore } from './store';

afterEach(() => useRoomStore.setState({ look: null, clock: null }));

describe('room store: light', () => {
  it('follows the clock by default and cycles the looks back to auto', () => {
    expect(useRoomStore.getState().look).toBeNull();
    const seen: (string | null)[] = [];
    for (let i = 0; i < 5; i++) {
      useRoomStore.getState().cycleLook();
      seen.push(useRoomStore.getState().look);
    }
    expect(seen).toEqual(['morning', 'day', 'evening', 'night', null]);
  });

  it('only notifies when the clock minute changes', () => {
    const listener = vi.fn();
    const unsubscribe = useRoomStore.subscribe(listener);
    useRoomStore.getState().setClock(600);
    useRoomStore.getState().setClock(600);
    useRoomStore.getState().setClock(601);
    unsubscribe();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(useRoomStore.getState().clock).toBe(601);
  });
});
