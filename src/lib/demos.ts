export type LoggedSet = { weight: number; reps: number };

/** Estimated one-rep max (Epley), as Trackr works it out: 62.5 × 5 is 72.9. */
export function oneRepMax({ weight, reps }: LoggedSet): number {
  return reps <= 1 ? weight : weight * (1 + reps / 30);
}

/** Whether a set beats every set before it: the best estimate, or the best weight at those reps. */
export function isRecord(set: LoggedSet, before: LoggedSet[]): boolean {
  if (oneRepMax(set) > Math.max(0, ...before.map(oneRepMax))) return true;
  const sameReps = before.filter(({ reps }) => reps === set.reps);
  return sameReps.length > 0 && sameReps.every(({ weight }) => set.weight > weight);
}

const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** 113000 → "₹1,13,000". */
export function formatRupees(amount: number): string {
  return `₹${rupees.format(Math.round(amount))}`;
}

/** The days on which a lift was better than on every day before it. */
export function recordDays(days: number[]): boolean[] {
  return days.map((value, index) => index > 0 && value > Math.max(...days.slice(0, index)));
}

export type Task = { title: string; when?: string; list?: string };

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

/**
 * Reads a typed task the way Ledge's quick add does, in small: "pay rent tomorrow 5pm #home" is "Pay
 * rent", "Tomorrow, 5:00 pm", in the list Home. Whatever it does not know stays in the title.
 */
export function readTask(typed: string): Task {
  let title = ` ${typed} `;
  const take = (pattern: RegExp) => {
    const found = pattern.exec(title);
    if (found) title = title.replace(found[0], ' ');
    return found;
  };
  const list = take(/\s#([\p{L}\p{N}_-]+)/u)?.[1];
  const time = take(/\s(?:at\s+)?(1[0-2]|0?[1-9])(?::([0-5]\d))?\s?(am|pm)(?=\s)/i);
  const day = take(
    /\s(?:on\s+)?(today|tomorrow|(?:mon|tues|wednes|thurs|fri|satur|sun)day)(?=\s)/i,
  )?.[1];
  const when = [
    day && capital(day),
    time && `${Number(time[1])}:${time[2] ?? '00'} ${time[3]!.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(', ');
  title = title.replace(/\s+/g, ' ').trim() || typed.trim();
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    ...(when && { when }),
    ...(list && { list: capital(list) }),
  };
}
