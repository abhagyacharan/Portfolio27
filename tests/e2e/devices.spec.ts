import { expect, test, type Page } from '@playwright/test';
import { firstTrip } from './content';

// Screens that are neither a usual phone nor a laptop: foldables, open and closed, and phones held
// sideways. The sizes are what a browser leaves for the page.

const SCREENS = {
  'the cover of a flip phone': { width: 320, height: 340 },
  'a Galaxy Fold, closed': { width: 344, height: 740 },
  'a Galaxy Fold, open': { width: 690, height: 730 },
  'an iPhone Duo, closed': { width: 466, height: 560 },
  'an iPhone Duo, open': { width: 669, height: 830 },
  'an iPhone Duo, open and sideways': { width: 951, height: 560 },
  'a small iPhone, sideways': { width: 667, height: 331 },
  'a large iPhone, sideways': { width: 932, height: 370 },
  'a phone that folds in three': { width: 1000, height: 690 },
};

test.skip(({ isMobile }) => !isMobile, 'Only for a finger.');

for (const [name, size] of Object.entries(SCREENS)) {
  test(`nothing is lost on ${name}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(size);
    for (const path of ['/', '/life', '/projects/ledge', `/life/${firstTrip!.slug}`]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const wrong = await page.evaluate(() => {
        const found: string[] = [];
        window.scrollTo(9999, 0);
        if (window.scrollX > 0) found.push(`scrolls ${window.scrollX}px sideways`);
        window.scrollTo(0, 0);
        // The parts that hang around the name stay out from under the header.
        const head = document.querySelector('header')!.getBoundingClientRect().bottom;
        for (const part of document.querySelectorAll('.hero-side [data-anchor]')) {
          const { top } = part.querySelector('.anchor-copy')!.getBoundingClientRect();
          if (top < head - 2) found.push(`${part.getAttribute('data-anchor')} is under the header`);
        }
        // The words of the demos can be read (pictures of words are `aria-hidden`).
        for (const element of document.querySelectorAll('.fit *')) {
          const own = [...element.childNodes].some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim(),
          );
          if (!own || element.closest('[aria-hidden="true"], svg, .sr-only')) continue;
          if (!element.checkVisibility()) continue;
          const zoom = Number(getComputedStyle(element.closest('.fit')!).zoom) || 1;
          const px = parseFloat(getComputedStyle(element).fontSize) * zoom;
          if (px < 11) found.push(`${px.toFixed(1)}px: ${element.textContent}`);
        }
        return found;
      });
      expect(wrong, path).toEqual([]);
    }
  });
}

/** How far the parts are from where they hang in the hero, at most. */
const astray = (page: Page) =>
  page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll('[data-anchor]')].flatMap((anchor) => {
        const from = anchor.getBoundingClientRect();
        const id = anchor.getAttribute('data-anchor');
        const part = document.querySelector(`[data-slot="${id}"] [data-flier]`);
        if (from.width === 0 || !part) return [];
        const at = part.getBoundingClientRect();
        return [
          Math.hypot(
            from.left + from.width / 2 - at.left - at.width / 2,
            from.top + from.height / 2 - at.top - at.height / 2,
          ),
        ];
      }),
    ),
  );

test('opening, turning and closing a foldable leaves every part where it belongs', async ({
  page,
}) => {
  for (const path of ['/', '/life']) {
    await page.setViewportSize(SCREENS['an iPhone Duo, closed']);
    await page.goto(path);
    await expect(page.locator('html')).toHaveClass(/parts-loose/);
    for (const size of [
      SCREENS['an iPhone Duo, open'],
      SCREENS['an iPhone Duo, open and sideways'],
      SCREENS['an iPhone Duo, open'],
      SCREENS['an iPhone Duo, closed'],
    ]) {
      await page.setViewportSize(size);
      // They drift by up to 5px while they hang there.
      await expect.poll(() => astray(page), { message: `${path} ${size.width}` }).toBeLessThan(12);
    }
  }
});
