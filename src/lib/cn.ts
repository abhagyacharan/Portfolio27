import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

export type { ClassValue };

// Teach tailwind-merge the custom radius and shadow tokens from globals.css, so `rounded-pill`
// replaces `rounded-md` and `shadow-panel` replaces `shadow-lg` instead of both being kept.
const twMerge = extendTailwindMerge<'fill-title' | 'fill-spectrum' | 'fill-underline'>({
  extend: {
    theme: {
      radius: ['xs', 'pill'],
      shadow: ['panel', 'float'],
    },
    // Our own utilities that start like SVG `fill-*`: their own groups, so the title sweep
    // (`fill-title fill-spectrum`) keeps both instead of the second removing the first.
    classGroups: {
      'fill-title': ['fill-title'],
      'fill-spectrum': ['fill-spectrum'],
      'fill-underline': ['fill-underline'],
    },
  },
});

/** Join class names, skipping falsy values; later Tailwind classes win over earlier ones. */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
