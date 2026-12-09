import { Section } from '@/components/ui';
import type { LifeCopy } from '@/content';

type Hobby = LifeCopy['hobbies'][number];

/**
 * Off the clock as plain rows divided by dashed rules: the name in bold, its one line beside it on
 * desktop (under it on phones). No cards, no icons.
 */
export function HobbyList({ hobbies }: { hobbies: Hobby[] }) {
  if (hobbies.length === 0) return null;
  return (
    <Section className="reveal">
      <ul className="divide-rule-y">
        {hobbies.map((hobby) => (
          <li
            key={hobby.name}
            className="grid grid-cols-1 gap-1.5 px-6 py-6 desk:grid-cols-[minmax(0,2fr)_minmax(0,7fr)_minmax(0,3fr)] desk:gap-0 desk:px-0 desk:py-0"
          >
            <span className="type-body font-semibold text-ink desk:rule-r desk:px-10 desk:py-7 desk:whitespace-nowrap">
              {hobby.name}
            </span>
            <span className="max-w-[60ch] type-body text-muted desk:col-span-2 desk:px-10 desk:py-7">
              {hobby.line}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
