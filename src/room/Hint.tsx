'use client';

import { cn } from '@/lib/cn';
import { useRoomStore } from './store';

type HintProps = {
  hint: string;
  /** Extra line above the hint (the no-WebGL note); stays after the hint fades. */
  note?: string;
  /** Hidden until the room is ready. */
  visible: boolean;
};

/** "Click anything with a glowing dot" at the bottom of the room; fades after the first open. */
export function Hint({ hint, note, visible }: HintProps) {
  const touched = useRoomStore((state) => state.touched);
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-3 bottom-[22px] flex flex-col items-center gap-2 text-center',
        !visible && 'invisible',
      )}
    >
      {note ? (
        <p className="max-w-[46ch] rounded-[12px] glass px-3.5 py-2 text-xs text-muted">{note}</p>
      ) : null}
      <p
        aria-hidden={touched}
        className={cn(
          'rounded-pill glass px-3.5 py-[7px] text-xs text-muted transition-opacity duration-500 ease-out-soft',
          touched && 'opacity-0',
        )}
      >
        {hint}
      </p>
    </div>
  );
}
