'use client';

import { useState, type ReactNode } from 'react';
import { Dialog } from 'radix-ui';

/** A question before something that cannot simply be typed again. */
export function Ask({
  trigger,
  title,
  action,
  onYes,
  children,
}: {
  trigger: ReactNode;
  title: string;
  action: string;
  onYes: () => Promise<void>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');

  async function yes() {
    setState('busy');
    try {
      await onYes();
      setOpen(false);
      setState('ready');
    } catch {
      setState('failed');
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (state === 'busy') return;
        setState('ready');
        setOpen(next);
      }}
    >
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-night/65" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 max-h-[86svh] w-[min(480px,calc(100vw-40px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[20px] bg-bg p-7 text-ink edge"
        >
          <Dialog.Title className="type-title">{title}</Dialog.Title>
          <div className="mt-3 text-[16px] leading-[1.45] text-ink-soft">{children}</div>
          <p role="status" className="text-[15px] font-medium text-orange-text">
            {state === 'failed' ? (
              <span className="mt-3 block">
                That did not work. Is the Studio window still open?
              </span>
            ) : null}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={yes}
              disabled={state === 'busy'}
              className="button disabled:opacity-45"
            >
              {state === 'busy' ? 'One moment…' : action}
            </button>
            <Dialog.Close asChild>
              <button type="button" className="button button-quiet">
                Cancel
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
