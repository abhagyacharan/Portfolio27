/** The key that opens the terminal. */
export const TERMINAL_HOTKEY = '/';

/** The parts of a keydown event the hotkey looks at (a KeyboardEvent fits). */
export type HotkeyEvent = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  isComposing?: boolean;
  repeat?: boolean;
};

export type HotkeyState = {
  /** Focus is in a text field (input, textarea, select or contenteditable). */
  typing: boolean;
  /** A dialog (the terminal itself, the site menu) is already open. */
  dialogOpen: boolean;
};

/** True when this keydown should open the terminal: a plain `/` while nothing else wants it. */
export function opensTerminal(event: HotkeyEvent, state: HotkeyState): boolean {
  if (event.key !== TERMINAL_HOTKEY) return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (event.defaultPrevented || event.isComposing || event.repeat) return false;
  return !state.typing && !state.dialogOpen;
}
