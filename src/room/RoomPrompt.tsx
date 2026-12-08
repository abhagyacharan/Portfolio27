import { ViewTransition } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/** The view-transition name the prompt cell and the /room stage share. */
export const ROOM_STAGE = 'room-stage';
/**
 * The navigation type the prompt sets (Link `transitionTypes`), and the view-transition class the
 * pair gets for it. Only this navigation morphs; any other (the back link, browser Back, a
 * refresh) swaps instantly. The animation is in globals.css (`.room-open`).
 */
export const ROOM_OPEN = 'room-open';

/** Applied to both ends of the pair: morph on ROOM_OPEN, nothing on any other transition. */
export const ROOM_STAGE_SHARE = { [ROOM_OPEN]: ROOM_OPEN, default: 'none' };

export type RoomPromptProps = {
  /** The one line (`pages.home.roomPrompt`, "Step into the room"). */
  label: string;
  /** Where the room is. */
  href?: string;
  className?: string;
};

/**
 * "Step into the room": a full-width cell that opens the box. A real link to /room (works without
 * JavaScript; middle-click opens a tab), prefetched in full so the room is ready when clicked.
 * On click, Next navigates inside a React transition tagged ROOM_OPEN; the cell and the /room
 * stage share the ROOM_STAGE view-transition name, so the browser grows this cell into the full
 * viewport while the room fades in, and the URL becomes /room (Back returns home). Without the
 * View Transitions API, or with reduced motion, it is a plain, instant navigation.
 */
export function RoomPrompt({ label, href = '/room', className }: RoomPromptProps) {
  return (
    <ViewTransition name={ROOM_STAGE} share={ROOM_STAGE_SHARE} default="none">
      <Link
        href={href}
        prefetch
        transitionTypes={[ROOM_OPEN]}
        data-room-prompt=""
        className={cn(
          'group relative flex min-h-44 w-full items-end justify-between gap-6 bg-bg px-6 py-8 text-ink no-underline',
          'transition-colors duration-200 ease-out-soft hover:bg-surface-alt focus-visible:outline-offset-[-4px]',
          'desk:min-h-64 desk:items-center desk:px-10',
          className,
        )}
      >
        <span className="type-display-l transition-colors duration-200 ease-out-soft desk:group-hover:text-signal desk:group-focus-visible:text-signal">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-pill border border-line-strong transition-[background-color,border-color,color,rotate] duration-[350ms] ease-out-soft group-hover:border-ink group-hover:bg-ink group-hover:text-bg group-focus-visible:border-ink group-focus-visible:bg-ink group-focus-visible:text-bg motion-safe:group-hover:-rotate-45 motion-safe:group-focus-visible:-rotate-45"
        >
          <ArrowRight strokeWidth={1.75} className="size-5" />
        </span>
      </Link>
    </ViewTransition>
  );
}
