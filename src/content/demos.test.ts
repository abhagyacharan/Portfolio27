import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// `server-only` throws outside React Server Components; stub it for unit tests.
vi.mock('server-only', () => ({}));

import { oneRepMax } from '@/lib/demos';
import { getDemos } from './demos';

describe('content/demos.json', () => {
  const demos = getDemos();

  it('points only at rows, moods and answers that exist', () => {
    const { breakdown, journal, voice } = demos.ledge;
    expect(journal.moods[journal.chosen]).toBeDefined();
    for (const line of voice.lines) {
      if ('category' in line) expect(breakdown.items[line.category]).toBeDefined();
    }
    for (const { options, answer, from } of demos.mockr.questions) {
      expect(options[answer]).toBeDefined();
      expect(demos.mockr.resume.lines[from]).toBeDefined();
    }
    expect(demos.mockr.results.verdicts.at(-1)!.from).toBe(0);
  });

  it('shows only dishes the model knows', () => {
    const { known, dishes } = demos.calorease;
    for (const { name } of dishes) expect(known).toContain(name);
  });

  it('uses photos that are in public/', () => {
    const photos = [...demos.calorease.dishes.map((dish) => dish.photo)];
    for (const photo of [...photos, demos.portfolio.day, demos.portfolio.night]) {
      expect(existsSync(path.join(process.cwd(), 'public', photo)), photo).toBe(true);
    }
  });

  it('has sets of today for every exercise, none better than its best', () => {
    const [, ...others] = demos.trackr.exercises;
    for (const { name, today, trend } of others) {
      expect(today, name).toHaveLength(3);
      for (const set of today) expect(oneRepMax(set), name).toBeLessThan(Math.max(...trend));
    }
  });

  it('starts Ledge inside its budget', () => {
    const { budget, remaining, days } = demos.ledge.safe;
    expect(remaining).toBeLessThan(budget);
    expect(days).toBeGreaterThan(0);
  });
});
