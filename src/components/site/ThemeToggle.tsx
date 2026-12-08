'use client';

import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { THEME_STORAGE_KEY, otherTheme, shouldFollowSystem, type Theme } from '@/lib/theme';

type ThemeToggleProps = {
  /** Accessible names from pages.json (`ui.theme`). */
  labels: { toDark: string; toLight: string };
};

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

function readStored(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Light/dark switch: one button, so keyboard focus stays on it after a toggle. Both icons and both
 * labels are rendered and the `dark` class on <html> shows one of each in CSS (hidden text is left
 * out of the accessible name), so the server markup matches the client. The change crossfades
 * through a view transition where supported and motion is allowed. Until the visitor picks, the
 * theme follows the system setting live.
 */
export function ThemeToggle({ labels }: ThemeToggleProps) {
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      if (shouldFollowSystem(readStored())) apply(event.matches ? 'dark' : 'light');
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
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
    if (!calm && typeof document.startViewTransition === 'function') {
      document.startViewTransition(run);
    } else {
      run();
    }
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggle} className="size-11">
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">{labels.toDark}</span>
      <span className="sr-only hidden dark:inline">{labels.toLight}</span>
    </Button>
  );
}
