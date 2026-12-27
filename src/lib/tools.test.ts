import { describe, expect, it } from 'vitest';
import { toolUse } from './tools';

describe('toolUse', () => {
  it('matches tools to the projects that use them, whatever the case', () => {
    const projects = [
      { slug: 'a', title: 'A', stack: ['Next.js', 'groq'] },
      { slug: 'b', title: 'B', stack: ['Groq'] },
    ];
    expect(toolUse([{ group: 'AI', items: ['Groq', 'RAG'] }], projects)).toEqual([
      {
        group: 'AI',
        tools: [
          { name: 'Groq', usedBy: ['a', 'b'] },
          { name: 'RAG', usedBy: [] },
        ],
      },
    ]);
  });
});
