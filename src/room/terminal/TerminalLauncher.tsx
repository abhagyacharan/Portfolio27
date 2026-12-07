'use client';

import { SquareTerminal } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { TERMINAL_HOTKEY } from '@/lib/terminal/hotkey';
import { useTerminalStore } from './store';

export type TerminalLauncherProps = {
  /** Button text and accessible name (content/pages.json `terminal.button`). */
  label: string;
  className?: string;
};

/** The button that opens the terminal and becomes the element focus returns to. */
export function TerminalLauncher({ label, className }: TerminalLauncherProps) {
  const open = useTerminalStore((state) => state.open);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts={TERMINAL_HOTKEY}
      onClick={(event) => useTerminalStore.getState().show(event.currentTarget)}
      className={cn('glass', className)}
    >
      <SquareTerminal aria-hidden="true" />
      {label}
      <kbd
        aria-hidden="true"
        className="hidden rounded-sm border border-line px-1.5 font-mono text-[11px] leading-4 text-muted desk:inline-block"
      >
        {TERMINAL_HOTKEY}
      </kbd>
    </Button>
  );
}
