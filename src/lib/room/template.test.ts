import { describe, expect, it } from 'vitest';
import { fillTemplate } from './template';

describe('fillTemplate', () => {
  it('fills named placeholders', () => {
    expect(fillTemplate('Open {label}', { label: 'Projects' })).toBe('Open Projects');
    expect(fillTemplate('In the room: {thing}', { thing: 'the bike' })).toBe(
      'In the room: the bike',
    );
  });

  it('fills repeated placeholders', () => {
    expect(fillTemplate('{a} and {a}', { a: 'x' })).toBe('x and x');
  });

  it('leaves unknown placeholders visible', () => {
    expect(fillTemplate('Open {lable}', { label: 'Music' })).toBe('Open {lable}');
    expect(fillTemplate('{toString}', {})).toBe('{toString}');
  });
});
