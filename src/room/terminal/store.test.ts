import { afterEach, describe, expect, it } from 'vitest';
import { useTerminalStore } from './store';

afterEach(() => useTerminalStore.setState({ open: false, opener: null }));

describe('useTerminalStore', () => {
  it('starts closed', () => {
    expect(useTerminalStore.getState()).toMatchObject({ open: false, opener: null });
  });

  it('opens with and without an opener and closes', () => {
    const opener = {} as HTMLElement;
    useTerminalStore.getState().show(opener);
    expect(useTerminalStore.getState()).toMatchObject({ open: true, opener });
    useTerminalStore.getState().hide();
    // The opener stays so focus can go back to it after the dialog closes.
    expect(useTerminalStore.getState()).toMatchObject({ open: false, opener });
    useTerminalStore.getState().show();
    expect(useTerminalStore.getState()).toMatchObject({ open: true, opener: null });
  });

  it('does not notify when hiding while closed', () => {
    let calls = 0;
    const unsubscribe = useTerminalStore.subscribe(() => calls++);
    useTerminalStore.getState().hide();
    unsubscribe();
    expect(calls).toBe(0);
  });
});
