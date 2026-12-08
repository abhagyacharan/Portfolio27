import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/*
 * The dashed box grid (spec phase 2.5 §2.4). A page is one Frame; its column holds Sections
 * stacked top to bottom; a Section holds a row of Cells; one Cell per page may be the blue Field.
 *
 *   <Frame>
 *     <SiteHeader />
 *     <Section band marks>
 *       <Cells cols="wide">
 *         <Cell>…</Cell>
 *         <Field>…</Field>
 *       </Cells>
 *     </Section>
 *   </Frame>
 *
 * Sections must be direct children of the frame column (their edges are the frame's edges).
 */

type Base = {
  className?: string;
  children?: ReactNode;
};

type Polymorphic = Base & {
  /** The element to render (default `div`). */
  as?: ElementType;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>;

/**
 * The page frame: the centred column (max 1280px, 20px from the edges on phones, 40px on
 * desktop) plus its full-height dashed side rules, fixed to the viewport. The rules sit under
 * positioned content (header, room box, field) and over plain backgrounds.
 */
export function Frame({ className, children }: Base) {
  return (
    // overflow-x: clip keeps the full-bleed fills and rules from widening the page (it does not
    // create a scroll container, so the sticky header still sticks).
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <div aria-hidden="true" data-frame-rules className="pointer-events-none fixed inset-0">
        <div className="frame h-full rule-x" />
      </div>
      <div className={cn('frame flex flex-1 flex-col', className)}>{children}</div>
    </div>
  );
}

/** A `+` where a full-bleed rule crosses a frame edge. */
function Mark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 11 11"
      className={cn('pointer-events-none absolute stroke-line-strong', className)}
    >
      <path d="M5.5 0v11M0 5.5h11" strokeWidth="1" />
    </svg>
  );
}

type SectionProps = Polymorphic & {
  /** Full-bleed dashed rules: `bottom` (default; sections stack), `top`, `both` or `none`. */
  rules?: 'top' | 'bottom' | 'both' | 'none';
  /** Sit on the grey band (surface-alt), full bleed. */
  band?: boolean;
  /** Small `+` marks where the rules cross the frame edges. */
  marks?: boolean;
};

/** A full-width row of the grid, separated from its neighbours by full-bleed dashed rules. */
export function Section({
  as: Tag = 'section',
  rules = 'bottom',
  band = false,
  marks = false,
  className,
  children,
  ...rest
}: SectionProps) {
  const top = rules === 'top' || rules === 'both';
  const bottom = rules === 'bottom' || rules === 'both';
  return (
    <Tag
      className={cn(
        'relative',
        band && 'band',
        top && 'rule-bleed-t',
        bottom && 'rule-bleed-b',
        className,
      )}
      {...rest}
    >
      {/* The band covers the fixed side rules, so it draws its own. */}
      {band ? <div className="h-full rule-x">{children}</div> : children}
      {marks && top ? (
        <>
          <Mark className="-top-[5px] -left-[5px]" />
          <Mark className="-top-[5px] -right-[5px]" />
        </>
      ) : null}
      {marks && bottom ? (
        <>
          <Mark className="-bottom-[5px] -left-[5px]" />
          <Mark className="-right-[5px] -bottom-[5px]" />
        </>
      ) : null}
    </Tag>
  );
}

const COLS = {
  /** One column at every width. */
  '1': '',
  '2': 'desk:grid-cols-2',
  '3': 'desk:grid-cols-3',
  '4': 'desk:grid-cols-4',
  /** A wide cell and an aside (8 + 4 of 12): page headers, text beside a fact. */
  wide: 'desk:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
  /** A number column, a wide cell and an aside (2 + 7 + 3 of 12): Signal's SectionHeader. */
  index: 'desk:grid-cols-[minmax(0,2fr)_minmax(0,7fr)_minmax(0,3fr)]',
} as const;

type CellsProps = Polymorphic & {
  /** Desktop columns (phones always stack). One row on desktop: use another Cells for more. */
  cols?: keyof typeof COLS;
};

/** A row of boxes divided by dashed rules; on phones the boxes stack, still divided. */
export function Cells({ as: Tag = 'div', cols = '2', className, children, ...rest }: CellsProps) {
  return (
    <Tag
      className={cn(
        'divide-rule-y grid grid-cols-1',
        cols !== '1' && 'desk:divide-rule-x',
        COLS[cols],
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const PAD = {
  none: '',
  /** 24px on phones, 32px on desktop (Signal space-6). */
  md: 'p-6 desk:p-8',
  /** Roomier: 40px tall on phones, 40px all round on desktop (space-7). */
  lg: 'px-6 py-10 desk:p-10',
} as const;

type CellProps = Polymorphic & {
  /** Inner padding (default `md`). Cells are square-cornered; round tiles go inside them. */
  pad?: keyof typeof PAD;
};

/** One box of a Cells row. */
export function Cell({ as: Tag = 'div', pad = 'md', className, children, ...rest }: CellProps) {
  return (
    <Tag className={cn('min-w-0', PAD[pad], className)} {...rest}>
      {children}
    </Tag>
  );
}

type FieldProps = CellProps & {
  /** Blue (the default) or the orange field (home's About), which carries ink text. */
  tone?: 'blue' | 'orange';
};

/**
 * The colour field: a Cell filled with the field colour and its soft highlight, carrying on-field
 * text (tokens inside it switch, so buttons and labels adapt). One per page (two on home); never
 * put signal orange on a blue field. Marked `data-field` so tests can count them.
 */
export function Field({ className, tone = 'blue', ...props }: FieldProps) {
  return (
    <Cell
      data-field={tone === 'orange' ? 'orange' : ''}
      className={cn('relative isolate field-glow', className)}
      {...props}
    />
  );
}
