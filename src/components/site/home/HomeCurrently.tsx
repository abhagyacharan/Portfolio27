import type { WorkCopy } from '@/content';

/**
 * What I'm on right now: one row per line, its label in bold and the text running on after it
 * (the text starts lower-case and reads as one sentence with the label).
 */
export function HomeCurrently({ rows }: { rows: WorkCopy['currently'] }) {
  return (
    <ul>
      {rows.map((row) => (
        <li key={row.label} className="py-5 type-body text-ink-soft not-first:rule-t first:pt-0">
          <b className="font-semibold text-ink">{row.label}</b> {row.text}
        </li>
      ))}
    </ul>
  );
}
