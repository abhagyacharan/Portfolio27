import { expect, test, type Page } from '@playwright/test';

// Everything is seen whole: at the sizes a laptop or a monitor leaves for the page, no section, project
// or trip is taller than the screen under the header, and nothing of the next one lies over it.

const SCREENS = [
  { width: 1024, height: 768 },
  { width: 1280, height: 640 },
  { width: 1366, height: 650 },
  { width: 1536, height: 730 },
  { width: 1920, height: 940 },
];
const LAPTOP = { width: 1536, height: 730 };
const WHOLE = {
  '/': [
    'main > section:first-of-type',
    '#projects [data-frame]',
    'section[aria-labelledby="tools-heading"]',
    '.path .hold-still > div',
    '.belief',
    '#work-currently',
  ],
  '/life': ['main > header', '#rides [data-frame]', '#music', '#off-the-clock'],
};

test.skip(({ isMobile }) => Boolean(isMobile), 'Phones scroll through a section.');

for (const screen of SCREENS) {
  test(`every section fits a ${screen.width} by ${screen.height} page`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(screen);
    for (const [path, whole] of Object.entries(WHOLE)) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const tooTall = await page.evaluate((selectors) => {
        const head = document.querySelector('header')!.offsetHeight;
        // Only there with GitHub set up.
        const live = document.querySelector('#commits') ? ['#commits'] : [];
        return [...selectors, ...live].flatMap((selector) => {
          const all = [...document.querySelectorAll(selector)];
          if (all.length === 0) return [`${selector}: not there`];
          return all.flatMap((element) => {
            const { paddingTop, paddingBottom } = getComputedStyle(element);
            // The space around a section may leave the screen; a panel's own may not.
            const around = element.matches('.hold-still > div')
              ? 0
              : parseFloat(paddingTop) + parseFloat(paddingBottom);
            const over = element.getBoundingClientRect().height - around - (innerHeight - head);
            return over > 1 ? [`${selector}: ${Math.round(over)}px too tall`] : [];
          });
        });
      }, whole);
      expect(tooTall, path).toEqual([]);
      const history = page.locator('#commits-heading');
      if (await history.count()) {
        const lines = await history.evaluate(
          (heading) => heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight),
        );
        expect(Math.round(lines), 'lines of Commit history').toBe(1);
      }
    }
  });
}

// Older Safari gets `tan(atan2(…))` wrong, and turned the parts of the hero upside down (`--slope` in
// globals.css). It is right once the angle is a plain number of degrees, so that is what is checked here.
test('the sizes of the parts and the demos come from angles that are already worked out', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 790 });
  await page.goto('/');
  const { sizes, slopes } = await page.evaluate(() => {
    const read = (selector: string, name: string) =>
      [...document.querySelectorAll(selector)].map((element) =>
        getComputedStyle(element).getPropertyValue(name).trim(),
      );
    return { sizes: read('.hero-side', '--k'), slopes: read('.fit', '--slope') };
  });
  expect(sizes).toHaveLength(2);
  for (const size of sizes) expect(size).toMatch(/^tan\([\d.]+deg\)$/);
  expect(slopes.length).toBeGreaterThan(0);
  for (const slope of slopes) expect(slope).toMatch(/^[\d.]+deg$/);
});

/** Scrolls there the way a person does, so the parts fly. */
async function travel(page: Page, to: number) {
  const from = await page.evaluate(() => window.scrollY);
  for (let step = 1; step <= 12; step += 1) {
    await page.evaluate((top) => window.scrollTo(0, top), from + ((to - from) * step) / 12);
    await page.waitForTimeout(24);
  }
  await page.waitForTimeout(700);
}

for (const path of ['/', '/life']) {
  test(`on ${path} a project or trip has its own parts, and no others, when it is on screen`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(LAPTOP);
    await page.goto(path);
    await expect(page.locator('html')).toHaveClass(/parts-loose/);
    const frames = page.locator('[data-frame]');
    for (let index = 0; index < (await frames.count()); index += 1) {
      const frame = frames.nth(index);
      // From when the last of it comes on screen to when its top reaches the header.
      const [first, last] = await frame.evaluate((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        const head = document.querySelector('header')!.offsetHeight;
        return [window.scrollY + bottom - window.innerHeight, window.scrollY + top - head];
      });
      for (const at of [first!, last!]) {
        await travel(page, at);
        const wrong = () =>
          frame.evaluate((element) => {
            const own = element.getBoundingClientRect();
            return [...document.querySelectorAll('[data-flier]')].flatMap((flier) => {
              const name = flier.parentElement!.dataset.slot;
              if (element.contains(flier)) {
                return flier.classList.contains('afloat') ? [`${name} is still in the air`] : [];
              }
              const box = flier.getBoundingClientRect();
              const over =
                box.left < own.right &&
                box.right > own.left &&
                box.top < own.bottom - 2 &&
                box.bottom > own.top + 2;
              return over ? [`${name} is in the way`] : [];
            });
          });
        // Polled: on a busy machine the last bit of a landing takes longer.
        const message = (await frame.getByRole('heading').textContent()) ?? '';
        await expect.poll(wrong, { message }).toEqual([]);
      }
    }
  });
}

// A demo is shrunk to fit; its words still have to be read. (Pictures of words, such as the days under
// the streak or the numbers on the watch, are `aria-hidden` and left out.)
for (const { width, height, least } of [
  { width: 1024, height: 768, least: 12 },
  { width: 1366, height: 650, least: 11 },
  { ...LAPTOP, least: 12.5 },
  { width: 390, height: 750, least: 12.5 },
]) {
  test(`no words are too small to read at ${width} by ${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    for (const path of ['/', '/life', '/projects/ledge']) {
      await page.goto(path);
      const small = await page.evaluate((limit) => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found = new Set<string>();
        while (walker.nextNode()) {
          const text = walker.currentNode.textContent!.trim();
          const element = walker.currentNode.parentElement!;
          if (!text || element.closest('[aria-hidden="true"], script, style, .sr-only, svg'))
            continue;
          if (!element.checkVisibility()) continue;
          const size =
            parseFloat(getComputedStyle(element).fontSize) *
            ((element as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1);
          if (size < limit) found.add(`${size.toFixed(1)}px: ${text.slice(0, 30)}`);
        }
        return [...found];
      }, least);
      expect(small, path).toEqual([]);
    }
  });
}

// The two blocks that hold still: what happens in them happens while all of them is on screen.
test('Path and What I believe play out in the middle of the screen', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto('/');
  const hold = (name: string) =>
    page.locator('.hold').filter({ has: page.getByRole('heading', { name, exact: true }) });
  const at = async (name: string, share: number) => {
    await hold(name).evaluate((section, part) => {
      const { top, height } = section.getBoundingClientRect();
      const stay = height - window.innerHeight;
      window.scrollTo({ top: window.scrollY + top + stay * part, behavior: 'instant' });
    }, share);
    await page.waitForTimeout(150);
    await expect(hold(name).locator('.hold-still > div')).toBeInViewport({ ratio: 1 });
  };
  const line = () =>
    page.locator('.path-done').evaluate((element) => {
      return new DOMMatrix(getComputedStyle(element).transform).a;
    });
  await at('Path', 0);
  expect(await line()).toBeLessThan(0.2);
  await at('Path', 0.4);
  expect(await line()).toBeGreaterThan(0.3);
  expect(await line()).toBeLessThan(0.8);
  await at('Path', 1);
  expect(await line()).toBe(1);

  const crooked = () =>
    page
      .locator('.fix-word')
      .evaluateAll(
        (words) =>
          words.filter((word) => Math.abs(parseFloat(getComputedStyle(word).rotate) || 0) > 0.5)
            .length,
      );
  await at('What I believe', 0);
  expect(await crooked()).toBe(4);
  await at('What I believe', 0.5);
  expect(await crooked()).toBe(2);
  await at('What I believe', 1);
  expect(await crooked()).toBe(0);
});

// The first photo of Life only touches the last letter of its title; the others keep off it, and over each other.
for (const screen of [...SCREENS, { width: 1440, height: 900 }, { width: 2560, height: 1300 }]) {
  test(`the title of Life can be read between its photos at ${screen.width} by ${screen.height}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(screen);
    await page.goto('/life');
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(() => {
      const title = document.querySelector('.life-title')!;
      const size = parseFloat(getComputedStyle(title).fontSize);
      const range = document.createRange();
      range.selectNodeContents(title);
      const lines = [...range.getClientRects()];
      const photos = [...document.querySelectorAll('.anchor-copy')].map((photo) =>
        photo.getBoundingClientRect(),
      );
      /** How much of the end of a line a photo covers, in letters' height; its box is tilted, so at most. */
      const covered = photos.map((photo) =>
        Math.max(
          0,
          ...lines.map(({ left, right, top, bottom, height }) =>
            photo.left < right &&
            photo.right > left &&
            photo.top < bottom - height * 0.2 &&
            photo.bottom > top + height * 0.2
              ? (right - photo.left) / size
              : 0,
          ),
        ),
      );
      const [, second, third, fourth] = photos;
      return {
        covered,
        overlap: fourth!.right > second!.left && second!.right > third!.left,
        seen: photos.filter(({ top }) => top < innerHeight).length,
      };
    });
    expect(found.covered[0]).toBeGreaterThan(0);
    expect(found.covered[0]).toBeLessThan(0.3);
    expect(found.covered.slice(1)).toEqual([0, 0, 0]);
    expect(found).toMatchObject({ overlap: true, seen: 4 });
  });
}

// The parts hang around the words, never over them, and as many on one side as on the other (or one more).
for (const screen of [...SCREENS, { width: 1440, height: 900 }, { width: 2560, height: 1300 }]) {
  test(`the parts keep off the words of the hero at ${screen.width} by ${screen.height}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(screen);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('.anchor-copy')].map((part) => ({
        id: part.parentElement!.dataset.anchor!,
        box: part.getBoundingClientRect(),
      }));
      const words = [...document.querySelectorAll('.hero-name span > .block, .hero-foot > *')].map(
        (element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getBoundingClientRect();
        },
      );
      const wrong = parts.flatMap(({ id, box }) => [
        ...(words.some(
          (word) =>
            box.left < word.right &&
            box.right > word.left &&
            box.top < word.bottom &&
            box.bottom > word.top,
        )
          ? [`${id} is over the words`]
          : []),
        ...(box.left < 0 || box.right > innerWidth || box.top < 0 || box.bottom > innerHeight
          ? [`${id} is cut off`]
          : []),
      ]);
      const left = parts.filter(({ box }) => box.right < innerWidth / 2).length;
      return { wrong, left, right: parts.length - left };
    });
    expect(found).toEqual({ wrong: [], left: 4, right: 5 });
  });
}

// On a phone or a tablet the first screen says who this is, what they want and how to reach them.
for (const screen of [
  { width: 390, height: 750 },
  { width: 768, height: 1024 },
]) {
  test(`the first screen says it all at ${screen.width} by ${screen.height}`, async ({ page }) => {
    await page.setViewportSize(screen);
    await page.goto('/');
    const intro = page.locator('.hero-foot');
    await expect(intro.getByRole('link', { name: 'Email me' })).toBeInViewport({ ratio: 1 });
    await expect(intro.getByRole('link', { name: 'Resume' })).toBeInViewport({ ratio: 1 });
    await expect(intro.locator('.hero-about')).toBeInViewport({ ratio: 1 });
  });

  test(`no part crosses the words at ${screen.width} by ${screen.height}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(screen);
    for (const path of ['/', '/life']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveClass(/parts-loose/);
      const end = await page
        .locator('[data-frame]')
        .first()
        .evaluate((frame) => frame.getBoundingClientRect().bottom + window.scrollY);
      for (let top = 0; top < end; top += 60) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
        await page.waitForTimeout(100);
        const covered = await page.evaluate(() => {
          const words = document.querySelectorAll('main h2, [data-frame] h3, .hero-about');
          return [...document.querySelectorAll('[data-flier].afloat')].flatMap((flier) => {
            const part = flier.getBoundingClientRect();
            return [...words].flatMap((element) => {
              const range = document.createRange();
              range.selectNodeContents(element);
              const box = range.getBoundingClientRect();
              const across = Math.min(part.right, box.right) - Math.max(part.left, box.left);
              const down = Math.min(part.bottom, box.bottom) - Math.max(part.top, box.top);
              const share = (across * down) / (box.width * box.height);
              return across > 0 && down > 0 && share > 0.1 ? [element.textContent!.trim()] : [];
            });
          });
        });
        expect(covered, `${path} at ${top}`).toEqual([]);
      }
    }
  });
}
