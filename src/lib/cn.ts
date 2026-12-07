import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

export type { ClassValue };

// Teach tailwind-merge the custom radius and shadow tokens from globals.css, so `rounded-pill`
// replaces `rounded-md` and `shadow-menu` replaces `shadow-lg` instead of both being kept.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['pill'],
      shadow: ['card', 'panel', 'menu', 'dot'],
    },
  },
});

/** Join class names, skipping falsy values; later Tailwind classes win over earlier ones. */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
