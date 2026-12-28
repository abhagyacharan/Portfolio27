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
export type Todo = Task & { id: number; done: boolean };

const sameTitle = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The first of `examples` that is not on the list yet, if there is one. */
export function nextExample(examples: string[], list: Todo[]): string | undefined {
  return examples.find((typed) => {
    const { title } = readTask(typed);
    return !list.some((task) => sameTitle(task.title, title));
  });
}

/**
 * The list with a task on top. One that is on it already comes up instead of being there twice, and
 * past `most` the last ones go, so no amount of pressing makes it endless.
 */
export function withTask(list: Todo[], task: Task, most: number): Todo[] {
  // New ones count down from -1, so they never meet the first ones.
  const id = Math.min(0, ...list.map((item) => item.id)) - 1;
  const others = list.filter(({ title }) => !sameTitle(title, task.title));
  return [{ ...task, id, done: false }, ...others].slice(0, most);
}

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
