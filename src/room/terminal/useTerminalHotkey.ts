'use client';

import { useEffect } from 'react';
import { opensTerminal } from '@/lib/terminal/hotkey';
import { useTerminalStore } from './store';

/** Focus is somewhere typing a `/` means a slash. */
function isTextField(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) return false;
  if (element.isContentEditable) return true;
  return (
    element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT'
  );
}

/**
 * A modal dialog is open (Radix dialogs: the site menu, the terminal). The room panel is
 * non-modal and has no `data-state`, so it does not block the key.
 */
function modalOpen(): boolean {
  if (useTerminalStore.getState().open) return true;
  return (
    document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"]') !== null
  );
}

/**
 * Opens the terminal on `/` when focus is not in a text field and no dialog is open. Mount it
 * once on pages with the room (spec D3). The focused element becomes the one focus returns to.
 */
export function useTerminalHotkey(enabled = true): void {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      const typing =
        isTextField(event.target instanceof Element ? event.target : null) ||
        isTextField(document.activeElement);
      if (!opensTerminal(event, { typing, dialogOpen: modalOpen() })) return;
      event.preventDefault();
      // With nothing focused, focus goes back to the corner's terminal button on close.
      const active = document.activeElement;
      const opener =
        active instanceof HTMLElement && active !== document.body
          ? active
          : document.querySelector<HTMLElement>('[data-terminal-launcher]');
      useTerminalStore.getState().show(opener);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
