import { describe, expect, it } from 'vitest';
import { nextProject } from './projects';

const list = [
  { slug: 'a', placeholder: false },
  { slug: 'b', placeholder: false },
  { slug: 'c', placeholder: false },
  { slug: 'todo', placeholder: true },
];

describe('nextProject', () => {
  it('returns the following project', () => {
    expect(nextProject(list, 'a')?.slug).toBe('b');
  });

  it('wraps round and skips placeholders', () => {
    expect(nextProject(list, 'c')?.slug).toBe('a');
  });

  it('starts at the first real project from a placeholder', () => {
    expect(nextProject(list, 'todo')?.slug).toBe('a');
  });

  it('returns null when there is no other real project', () => {
    expect(nextProject([{ slug: 'a', placeholder: false }], 'a')).toBeNull();
    expect(nextProject([], 'a')).toBeNull();
  });
});
