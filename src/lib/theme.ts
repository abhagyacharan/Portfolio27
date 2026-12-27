/** Light or dark site theme. The class `dark` on <html> turns the ink tokens on (tokens.css). */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The site is dark (the server sends it so) until the visitor picks light, whatever the system says. */
export function resolveTheme(stored: unknown): Theme {
  return isTheme(stored) ? stored : 'dark';
}

/** The browser's own bar around the page: `--bg` in tokens.css. */
export const THEME_COLOR: Record<Theme, string> = { dark: '#1b1b19', light: '#ececea' };

export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

/**
 * Runs inline in <head> before first paint so the page never flashes the wrong theme (and marks the
 * page as scripted, for layouts that need it). Same rule as
 * resolveTheme, written out because it runs before any bundle.
 */
export const themeScript = `(function(){document.documentElement.classList.add('js');try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');var d=s!=='light';var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
