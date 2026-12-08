/** Light or dark site theme. The class `dark` on <html> turns the ink tokens on (tokens.css). */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The stored choice if valid, else the system preference. */
export function resolveTheme(stored: unknown, systemDark: boolean): Theme {
  if (isTheme(stored)) return stored;
  return systemDark ? 'dark' : 'light';
}

/** True while the visitor has not picked a theme, so system changes should apply live. */
export function shouldFollowSystem(stored: unknown): boolean {
  return !isTheme(stored);
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

/**
 * Runs inline in <head> before first paint so the page never flashes the wrong theme. Same rule as
 * resolveTheme, written out because it runs before any bundle.
 */
export const themeScript = `(function(){try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');var d=s==='dark'||(s!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
