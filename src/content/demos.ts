import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const text = z.string().min(1);
const amount = z.number().nonnegative();
const set = z.object({ weight: amount, reps: z.number().int() });
const task = z.object({ title: text, when: text.optional(), list: text.optional() });

/**
 * content/demos.json: the words and numbers inside the working pieces of each project. Ledge, Trackr
 * and CalorEase use what their own demo accounts, screenshots and demo video show; Mockr's questions
 * (its look and its score lines are the real ones) and the spoken lines were written for this page.
 * None of it is live or real use. A `clue` says beside the piece what can be done with it.
 */
export const demosSchema = z.object({
  ledge: z.object({
    label: text,
    hint: text,
    plus: text,
    clue: text,
    safe: z.object({
      title: text,
      status: text,
      left: text,
      perDay: text,
      used: text,
      budget: amount,
      remaining: amount,
      days: z.number().positive(),
    }),
    breakdown: z.object({
      title: text,
      items: z.array(z.object({ name: text, amount })).min(1),
    }),
    tasks: z.object({
      title: text,
      left: text,
      add: text,
      /** What the box shows until something is typed, and what is added if nothing is: each once. */
      examples: z.array(text).min(1),
      hint: text,
      items: z.array(task.extend({ done: z.boolean() })).min(1),
    }),
    journal: z.object({
      today: text,
      date: text,
      mood: text,
      moods: z.array(text).min(2),
      chosen: z.number().int().nonnegative(),
      entry: text,
    }),
    voice: z.object({
      listening: text,
      check: text,
      save: text,
      discard: text,
      /** An expense (`category` is the row of the breakdown it lands in) or a task. */
      lines: z
        .array(
          z.union([
            z.object({ say: text, amount, category: z.number().int() }),
            z.object({ say: text, task }),
          ]),
        )
        .min(1),
    }),
  }),
  trackr: z.object({
    label: text,
    clue: text,
    split: text,
    day: text,
    /** How last night compares with the usual: one word, as on Trackr's Today. */
    ready: z.object({ title: text, word: text }),
    streak: text,
    week: text,
    target: z.number().positive(),
    done: z.number().nonnegative(),
    habits: z.array(z.object({ name: text, done: z.boolean() })),
    workout: text,
    /** The first is the one open to start with; `start` and `logged` are its sets of today. */
    exercises: z
      .array(
        z.object({
          name: text,
          unit: text,
          step: z.number().positive(),
          max: z.number().positive(),
          /** What the dials start on. */
          from: set,
          /** The best set before today. */
          last: set,
          /** The best estimated 1RM of each day before today. */
          trend: z.array(amount).min(2),
          /** Its sets of today; the first one has `logged` and `start`. */
          today: z.array(set).default([]),
        }),
      )
      .min(1),
    best: text,
    record: text,
    kg: text,
    weight: text,
    reps: text,
    sets: text,
    log: text,
    /** On the button when no more sets are taken. */
    enough: text,
    less: text,
    more: text,
    pr: text,
    start: set,
    logged: z.array(set).min(1),
  }),
  mockr: z.object({
    label: text,
    clue: text,
    /** The sheet behind the window: the lines the questions come from. */
    resume: z.object({
      title: text,
      name: text,
      lines: z.array(z.object({ project: text, text })).min(1),
    }),
    count: text,
    correct: text,
    right: text,
    wrong: text,
    next: text,
    finish: text,
    questions: z
      .array(
        z.object({
          topic: text,
          /** The line of the resume it was asked from. */
          from: z.number().int().nonnegative(),
          question: text,
          options: z.array(text).length(4),
          answer: z.number().int().nonnegative(),
          feedback: text,
        }),
      )
      .min(1),
    results: z.object({
      title: text,
      score: text,
      again: text,
      /** Best first; the last one starts at 0. */
      verdicts: z.array(z.object({ from: z.number(), text })).min(1),
    }),
  }),
  calorease: z.object({
    label: text,
    clue: text,
    tag: text,
    knows: text,
    calories: text,
    macros: z.tuple([text, text, text]),
    grams: text,
    burn: text,
    ways: z.tuple([text, text, text, text]),
    minutes: text,
    photos: text,
    /** Every dish the model was trained on. */
    known: z.array(text).length(20),
    dishes: z
      .array(
        z.object({
          name: text,
          photo: text,
          calories: amount,
          macros: z.tuple([amount, amount, amount]),
          /** Minutes for each of `ways`. */
          burn: z.tuple([amount, amount, amount, amount]),
        }),
      )
      .min(1),
  }),
  /** The three small details to try under What I believe. */
  belief: z.object({
    label: text,
    passes: z.object({
      name: text,
      rows: z.array(text).length(3),
      /** "{n}" and "{title}" are filled in. */
      pass: text,
      delete: text,
      gone: text,
      undo: text,
      /** What each pass adds. */
      steps: z.array(text).length(4),
    }),
    menu: z.object({
      name: text,
      label: text,
      /** The second is the one to start from. */
      items: z.array(z.object({ name: text, items: z.array(text).length(4) })).length(4),
      most: text,
      mine: text,
      start: text,
      again: text,
      watch: text,
      wrong: text,
      around: text,
      stayed: text,
    }),
    eye: z.object({
      name: text,
      triangle: text,
      ask: text,
      hint: text,
      done: text,
      again: text,
      right: text,
      /** "{px}" is filled in. */
      off: text,
      eyeWhy: text,
      rulerWhy: text,
      offWhy: text,
    }),
  }),
  portfolio: z.object({ label: text, clue: text, day: text, night: text }),
});

export type Demos = z.infer<typeof demosSchema>;

let cached: Demos | undefined;

export function getDemos(): Demos {
  if (!cached || process.env.NODE_ENV === 'development') {
    const file = path.join(process.cwd(), 'content', 'demos.json');
    const result = demosSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
    if (!result.success) {
      throw new Error(`content/demos.json: ${z.prettifyError(result.error)}`);
    }
    cached = result.data;
  }
  return cached;
}
