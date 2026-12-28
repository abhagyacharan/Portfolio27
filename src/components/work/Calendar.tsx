'use client';

import { useState, type CSSProperties } from 'react';
import type { Pages } from '@/content';
import { busiest, monthsOf, shortDay, weeksOf } from '@/lib/live/contributions';
import type { ContributionDay, Contributions } from '@/lib/live/types';
import { fillTemplate } from '@/lib/template';

/** How many weeks a phone has room for (`.calendar` in globals.css hides the ones before). */
const ON_A_PHONE = 22;
const LEVELS = [0, 1, 2, 3, 4] as const;

/**
 * A year of days, a column for each week, more blue the more there was. It fills from the left as it
 * comes up the screen. Point at a day (or tap it) and the line under it says what there was; until then
 * it names the busiest one.
 */
export function Calendar({
  calendar,
  labels,
}: {
  calendar: Contributions;
  labels: Pages['live']['github'];
}) {
  const [pointed, setPointed] = useState<ContributionDay | null>(null);
  const weeks = weeksOf(calendar.days);
  const months = new Map(monthsOf(weeks).map(({ week, name }) => [week, name]));
  const top = busiest(calendar.days);

  const say = (template: string, { date, count }: ContributionDay) =>
    fillTemplate(template, { day: shortDay(date), count: String(count) });
  const line = pointed
    ? say(
        pointed.count === 0 ? labels.none : pointed.count === 1 ? labels.one : labels.day,
        pointed,
      )
    : top
      ? say(labels.busiest, top)
      : null;

  const point = (event: React.PointerEvent) => {
    const at = (event.target as Element).closest<HTMLElement>('[data-day]')?.dataset.day;
    if (at) setPointed(calendar.days[Number(at)] ?? null);
  };
  const lead = weeks[0]?.findIndex(Boolean) ?? 0;
  const total = fillTemplate(labels.total, { count: String(calendar.total) });

  return (
    <div className="mt-(--after-heading)">
      <div
        role="img"
        aria-label={top ? `${total}. ${say(labels.busiest, top)}` : total}
        className="calendar"
        style={
          { '--weeks': weeks.length, '--few': Math.min(ON_A_PHONE, weeks.length) } as CSSProperties
        }
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setPointed(null)}
      >
        {weeks.map((week, index) => (
          <div
            key={index}
            className="calendar-week"
            data-old={index < weeks.length - ON_A_PHONE ? '' : undefined}
            style={{ '--i': index } as CSSProperties}
          >
            {Array.from({ length: 7 }, (_, row) => {
              const day = week[row];
              return day ? (
                <span
                  key={row}
                  data-day={index * 7 + row - lead}
                  data-level={day.level}
                  data-on={pointed === day ? '' : undefined}
                />
              ) : (
                <span key={row} />
              );
            })}
            <span className="calendar-month">{months.get(index)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 type-small text-muted tabular-nums desk:mt-3">
        <p>{line}</p>
        <p className="flex items-center gap-1.5" aria-hidden="true">
          {labels.less}
          {LEVELS.map((level) => (
            <span key={level} className="calendar-key" data-level={level} />
          ))}
          {labels.more}
        </p>
      </div>
    </div>
  );
}
