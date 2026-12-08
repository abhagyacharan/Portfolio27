'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { THEME_STORAGE_KEY, otherTheme, type Theme } from '@/lib/theme';

type ThemeToggleProps = {
  /** Accessible names from pages.json (`ui.theme`). */
  labels: { toDark: string; toLight: string };
};

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

/**
 * Light/dark switch. Both icons are rendered and the `dark` class on <html> picks one in CSS, so
 * the server markup matches the client with no flash. The change crossfades through a view
 * transition where supported and motion is allowed.
 */
export function ThemeToggle({ labels }: ThemeToggleProps) {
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
    <>
      {/* Both labels exist; only the one for the current theme is shown. */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggle}
        aria-label={labels.toDark}
        className="size-11 dark:hidden"
      >
        <Moon aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggle}
        aria-label={labels.toLight}
        className="hidden size-11 dark:inline-flex"
      >
        <Sun aria-hidden="true" />
      </Button>
    </>
  );
}
