import type { Activity, MovesSummary, MovesTotals } from './types';

/** Zero totals for every activity type. */
export function emptyTotals(): MovesTotals {
  return {
    run: { count: 0, distanceM: 0, movingS: 0 },
    ride: { count: 0, distanceM: 0, movingS: 0 },
    walk: { count: 0, distanceM: 0, movingS: 0 },
  };
}

/** Indian Standard Time, UTC+5:30, in minutes. */
export const IST_OFFSET_MINUTES = 330;

/** The start of `now`'s year in a fixed UTC offset (Hyderabad by default), as a Date. */
export function startOfYear(
  now: Date | number = Date.now(),
  utcOffsetMinutes = IST_OFFSET_MINUTES,
): Date {
  const offsetMs = utcOffsetMinutes * 60_000;
  const local = new Date((now instanceof Date ? now.getTime() : now) + offsetMs);
  return new Date(Date.UTC(local.getUTCFullYear(), 0, 1) - offsetMs);
}

/**
 * Totals per type for this year (activities starting at or after `yearStart`) and all time.
 * Pass only public activities: whatever is passed is counted.
 */
export function totalsByType(
  activities: Activity[],
  yearStart: Date | string | number,
): Pick<MovesSummary, 'thisYear' | 'allTime'> {
  const since = yearStart instanceof Date ? yearStart.getTime() : new Date(yearStart).getTime();
  const thisYear = emptyTotals();
  const allTime = emptyTotals();
  for (const activity of activities) {
    const add = (totals: MovesTotals) => {
      const row = totals[activity.type];
      row.count += 1;
      row.distanceM += activity.distanceM;
      row.movingS += activity.movingS;
    };
    add(allTime);
    if (new Date(activity.startDate).getTime() >= since) add(thisYear);
  }
  return { thisYear, allTime };
}
