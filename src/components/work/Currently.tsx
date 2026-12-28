import { Ruled, RuledRow } from '@/components/Ruled';
import type { Pages } from '@/content';

/** What I'm on now, and what I'm looking for. */
export function Currently({
  heading,
  rows,
}: {
  heading: string;
  rows: Pages['work']['currently'];
}) {
  return (
    <section
      id="work-currently"
      aria-labelledby="work-currently-heading"
      className="wrap pt-32 pb-36 desk:pt-44 desk:pb-44"
    >
      <h2 id="work-currently-heading" className="rise type-huge">
        {heading}
      </h2>
      <Ruled>
        {rows.map((row) => (
          <RuledRow key={row.label} label={row.label}>
            {row.text}
          </RuledRow>
        ))}
      </Ruled>
    </section>
  );
}
