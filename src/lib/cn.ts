import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

export type { ClassValue };

// Teach tailwind-merge the custom shadow token from globals.css, so `shadow-lift` replaces
// `shadow-lg` instead of both being kept.
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ['lift'] } },
});

/** Join class names, skipping falsy values; later Tailwind classes win over earlier ones. */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
