'use client';

import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { THEME_COLOR, THEME_STORAGE_KEY, otherTheme, resolveTheme, type Theme } from '@/lib/theme';

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

function readStored(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Light or dark: one button, so keyboard focus stays on it. Both icons and both labels are rendered
 * and the `dark` class on <html> shows one of each, so the server markup matches the client. The new
 * theme opens out from the button. Until the visitor picks light, the site is dark.
 */
export function ThemeToggle({ labels }: { labels: { toDark: string; toLight: string } }) {
  useEffect(() => {
    // The class is there from before the first paint (themeScript); this is for the browser's bar.
    apply(resolveTheme(readStored()));
  }, []);

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = otherTheme(root.classList.contains('dark') ? 'dark' : 'light');
    const run = () => {
      apply(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Storage can be blocked; the choice then lasts for this visit only.
      }
    };
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = event.currentTarget.getBoundingClientRect();
    root.style.setProperty('--theme-x', `${box.left + box.width / 2}px`);
    root.style.setProperty('--theme-y', `${box.top + box.height / 2}px`);
    if (!calm && typeof document.startViewTransition === 'function') {
      document.startViewTransition(run);
    } else {
      run();
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="-mr-3 grid size-11 cursor-pointer place-items-center rounded-full transition-[scale] duration-500 ease-spring active:scale-85"
    >
      <Moon aria-hidden="true" className="size-5 dark:hidden" strokeWidth={2.25} />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" strokeWidth={2.25} />
      <span className="sr-only dark:hidden">{labels.toDark}</span>
      <span className="sr-only hidden dark:inline">{labels.toLight}</span>
    </button>
  );
}
