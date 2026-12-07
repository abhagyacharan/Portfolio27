/** How many past commands the terminal keeps. */
export const HISTORY_LIMIT = 50;

/**
 * Command history. `index` is the entry being shown while walking (null when not walking);
 * `draft` keeps what was typed before walking started, so walking back down restores it.
 */
export type History = {
  entries: readonly string[];
  index: number | null;
  draft: string;
};

export const EMPTY_HISTORY: History = { entries: [], index: null, draft: '' };

/** Adds a run command. Blank input and a repeat of the last command are not added. */
export function recordHistory(history: History, input: string, limit = HISTORY_LIMIT): History {
  const entry = input.trim();
  const { entries } = history;
  const next =
    entry === '' || entries[entries.length - 1] === entry
      ? entries
      : [...entries, entry].slice(-limit);
  return { entries: next, index: null, draft: '' };
}

/**
 * Up (`-1`) shows the previous command, down (`1`) the next one, and past the newest the draft
 * comes back. `current` is the input's value now (saved as the draft when walking starts).
 */
export function walkHistory(
  history: History,
  direction: -1 | 1,
  current: string,
): { history: History; value: string } {
  const { entries, index } = history;
  if (entries.length === 0) return { history, value: current };

  if (direction === -1) {
    if (index === null) {
      const last = entries.length - 1;
      return { history: { entries, index: last, draft: current }, value: entries[last] };
    }
    const previous = Math.max(0, index - 1);
    return { history: { ...history, index: previous }, value: entries[previous] };
  }

  if (index === null) return { history, value: current };
  if (index + 1 >= entries.length) {
    return { history: { entries, index: null, draft: '' }, value: history.draft };
  }
  return { history: { ...history, index: index + 1 }, value: entries[index + 1] };
}
