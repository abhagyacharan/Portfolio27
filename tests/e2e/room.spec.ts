import { expect, test, type Locator, type Page } from '@playwright/test';

const OBJECTS = [
  { id: 'shelf', label: 'About', href: '/' },
  { id: 'records', label: 'Music', href: '/life#music' },
  { id: 'bike', label: 'Moves', href: '/life#rides' },
  { id: 'desk', label: 'Projects', href: '/#projects' },
  { id: 'corkboard', label: 'Now', href: '/now' },
] as const;

const SUBPAGES = ['/projects/mockr', '/life', '/life/chikmagalur', '/now'];

// Headless Chromium draws with software GL, so the room is slow to start.
test.setTimeout(90_000);
const SLOW = { timeout: 45_000 };

function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 900;
}

function hotspot(page: Page, label: string) {
  return page.getByRole('button', { name: `Open ${label}` });
}

function backLink(page: Page) {
  return page.getByRole('link', { name: 'Back to the page' });
}

/** The room's layer over the page (RoomStage); it exists only while the room is up. */
function stage(page: Page) {
  return page.locator('[data-room-stage]');
}

/** The room as one group, named in pages.json (`roomUi.label`). */
function roomGroup(page: Page) {
  return stage(page).getByRole('group').first();
}

/** What the room zooms out of and back into: the header button, or the phone's Menu button. */
function roomOrigin(page: Page) {
  return page.locator(isPhone(page) ? '[data-room-menu]' : 'header [data-room-trigger]');
}

/** Clicks the way into the room from the header (on phones, through the menu). */
async function clickRoomTrigger(page: Page, options: { modifiers?: 'ControlOrMeta'[] } = {}) {
  await reactReady(page, isPhone(page) ? '[data-room-menu]' : 'header [data-room-trigger]');
  if (isPhone(page)) {
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Step into my room' }).click(options);
  } else {
    await page.getByRole('link', { name: 'Step into my room' }).click(options);
  }
}

/**
 * React has hydrated the room: the clock is read in the browser only. Before that a click on the
 * back link is a plain page load.
 */
async function hydrated(page: Page) {
  await expect(page.locator('time', { hasText: /in Hyderabad$/ })).toBeVisible(SLOW);
}

/** The zoom has ended: the layer is fully open. */
async function roomOpen(page: Page) {
  await expect(stage(page)).toHaveAttribute('data-state', 'open', SLOW);
  await expect(backLink(page)).toBeVisible(SLOW);
}

/** The zoom out has ended and the layer is gone. */
async function roomClosed(page: Page) {
  await expect(stage(page)).toHaveCount(0, SLOW);
}

/**
 * The terminal button. Found by its data attribute: while the terminal (a modal) is open, the
 * rest of the page is hidden from the accessibility tree, so a role query would not find it.
 */
function launcher(page: Page) {
  return page.locator('[data-terminal-launcher]');
}

async function opacity(locator: Locator): Promise<string> {
  return locator.evaluate((element) => getComputedStyle(element).opacity);
}

/**
 * The hotspot buttons over the canvas are hidden until the room has drawn (the `invisible` layer)
 * and then shown only on keyboard focus. Once the light toggle is there, the canvas has drawn.
 */
async function roomDrawn(page: Page) {
  await page.goto('/room');
  await expect(page.getByRole('button', { name: /^Light: / })).toBeVisible(SLOW);
}

/** Tabs (as a keyboard visitor would) until `target` has focus. */
async function tabTo(page: Page, target: Locator, max = 25) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error('Tab never reached the element');
}

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      // eslint-disable-next-line prefer-rest-params -- forwards every argument unchanged
      return original.apply(this, arguments as never);
    } as typeof original;
  });
}

test.describe('the room, full-screen', () => {
  test('a direct load opens it over the Work page; the back link zooms out to the header button', async ({
    page,
  }, testInfo) => {
    await page.goto('/room');
    // Open from the server's first render: no zoom, no flash of the page under it.
    await expect(stage(page)).toHaveAttribute('data-state', 'open');
    await expect(stage(page)).toHaveAttribute('data-theme', 'light');
    const viewport = page.viewportSize();
    const box = await stage(page).boundingBox();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box).toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height });
    // The page under the room is hidden (and inert) while the room is up.
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await expect(page.locator('[data-frame-rules]')).toBeHidden();
    await expect(page.locator('footer')).toBeHidden();
    await expect(page.locator('[data-room-page]')).toHaveAttribute('inert', '');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The room');

    const back = backLink(page);
    await expect(back).toBeVisible();
    await hydrated(page);
    const backBox = await back.boundingBox();
    expect(backBox).toBeTruthy();
    if (!backBox) return;
    // Top right on desktop, top left on phones; inside the screen either way.
    expect(backBox.y).toBeLessThan(viewport.height / 4);
    expect(backBox.x).toBeGreaterThanOrEqual(0);
    expect(backBox.x + backBox.width).toBeLessThanOrEqual(viewport.width);
    if (testInfo.project.name === 'phone') expect(backBox.x).toBeLessThan(viewport.width / 2);
    else expect(backBox.x + backBox.width).toBeGreaterThan(viewport.width / 2);

    await back.click();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await roomClosed(page);
    await expect(page.locator('[data-room-page]')).not.toHaveAttribute('inert', '');
    await expect(page.locator('header').first()).toBeVisible();
    await expect(roomOrigin(page)).toBeInViewport();
    await expect(roomOrigin(page)).toBeFocused();
  });

  test('has no hint line and no dots', async ({ page }) => {
    await roomDrawn(page);
    await expect(page.getByText('glowing dot')).toHaveCount(0);
    for (const { label } of OBJECTS) {
      // The button is there and named, but shows nothing until keyboard focus.
      await expect(hotspot(page, label)).toHaveCount(1);
      expect(await opacity(hotspot(page, label))).toBe('0');
    }
  });

  test('a hotspot shows its name on keyboard focus and opens the right panel', async ({ page }) => {
    await roomDrawn(page);
    const button = hotspot(page, 'About');
    await tabTo(page, button);
    await expect.poll(() => opacity(button)).toBe('1');
    await expect(button).toHaveText('About');
    await page.keyboard.press('Enter');
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('heading', { name: 'About' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('each hotspot opens the right heading', async ({ page }) => {
    await roomDrawn(page);
    for (const { label } of OBJECTS) {
      const button = hotspot(page, label);
      // Off-canvas buttons are hidden (and out of the Tab order) by the projector.
      if (!(await button.isVisible())) continue;
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog').getByRole('heading', { name: label })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  });

  test('the "See all" link of each panel points at the new page', async ({ page }) => {
    await roomDrawn(page);
    for (const { label, href } of OBJECTS) {
      const button = hotspot(page, label);
      if (!(await button.isVisible())) continue;
      await button.focus();
      await page.keyboard.press('Enter');
      const panel = page.getByRole('dialog');
      await expect(panel.getByRole('heading', { name: label })).toBeVisible();
      await expect(panel.getByRole('link', { name: /See all/ })).toHaveAttribute('href', href);
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
    }
  });

  test('Esc closes the terminal, then the panel, and never leaves the room', async ({ page }) => {
    await page.goto('/room?focus=desk');
    const panel = page
      .getByRole('dialog')
      .filter({ has: page.getByRole('heading', { name: 'Projects' }) });
    await expect(panel).toBeVisible(SLOW);
    // The clock renders after hydration, so the launcher's handler is attached by then.
    await expect(page.locator('time', { hasText: /in Hyderabad$/ })).toBeVisible();
    await launcher(page).click();
    await expect(launcher(page)).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(launcher(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/\/room(\?focus=desk)?$/);
    await expect(backLink(page)).toBeVisible();
  });

  test('/room?focus=bike opens Moves on load', async ({ page }) => {
    await page.goto('/room?focus=bike');
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Moves' })).toBeVisible(
      SLOW,
    );
  });

  test('the panel is a bottom sheet on phones and a side panel on desktop', async ({ page }) => {
    await page.goto('/room?focus=records');
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible(SLOW);
    // Measure after the slide-in.
    await panel.evaluate((element) =>
      Promise.all(element.getAnimations().map((animation) => animation.finished)),
    );
    const viewport = page.viewportSize();
    const box = await panel.boundingBox();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    if (isPhone(page)) expect(box.y).toBeGreaterThan(viewport.height / 3);
    else expect(box.x).toBeGreaterThan(viewport.width / 2);
    // The panel never covers the way back.
    const back = await backLink(page).boundingBox();
    expect(back).toBeTruthy();
    if (back) expect(back.y + back.height).toBeLessThanOrEqual(box.y);
  });

  test('"See all" in a panel reaches its page, and the room goes', async ({ page }) => {
    await page.goto('/room?focus=records');
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible(SLOW);
    await hydrated(page);
    await panel.getByRole('link', { name: /See all/ }).click();
    await expect(page).toHaveURL(/\/life#music$/, SLOW);
    await roomClosed(page);
    await expect(page.locator('[data-room-page]')).not.toHaveAttribute('inert', '');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('no console errors on /room', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await roomDrawn(page);
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
});

/** React has hydrated `selector` (its props are attached), so a click is handled by the app. */
async function reactReady(page: Page, selector: string) {
  await page.waitForFunction(
    (sel) => {
      const element = document.querySelector(sel);
      return element !== null && Object.keys(element).some((key) => key.startsWith('__reactProps'));
    },
    selector,
    SLOW,
  );
}

/** Records whether the room's layer was ever moved by the zoom (an inline transform). */
async function watchZoom(page: Page) {
  await page.evaluate(() => {
    const flags = window as unknown as { __roomZoomed: boolean };
    flags.__roomZoomed = false;
    new MutationObserver(() => {
      const layer = document.querySelector<HTMLElement>('[data-room-stage]');
      if (layer?.style.transform) flags.__roomZoomed = true;
    }).observe(document.body, { subtree: true, childList: true, attributes: true });
  });
}

function zoomed(page: Page): Promise<boolean> {
  return page.evaluate(() => (window as unknown as { __roomZoomed: boolean }).__roomZoomed);
}

test.describe('the header button on Work', () => {
  test('zooms the room open in place at /room; the back link zooms it out', async ({ page }) => {
    await page.goto('/');
    // The home room card is gone; the header button is the way in.
    await expect(page.locator('[data-room-prompt]')).toHaveCount(0);
    await reactReady(page, isPhone(page) ? '[data-room-menu]' : 'header [data-room-trigger]');
    await watchZoom(page);
    await clickRoomTrigger(page);

    await expect(page).toHaveURL(/\/room$/, SLOW);
    await roomOpen(page);
    expect(await zoomed(page)).toBe(true);
    await expect(roomGroup(page)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await expect(page.locator('[data-room-page]')).toHaveAttribute('inert', '');
    // Back from here is back to the page it was opened from.
    await expect(backLink(page)).toHaveAttribute('href', '/');

    await backLink(page).click();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await roomClosed(page);
    await expect(roomOrigin(page)).toBeInViewport();
    await expect(roomOrigin(page)).toBeFocused();
    await expect(page.locator('[data-room-page]')).not.toHaveAttribute('inert', '');
  });

  test('browser Back zooms the room out; Forward opens it again', async ({ page }) => {
    await page.goto('/');
    await clickRoomTrigger(page);
    await expect(page).toHaveURL(/\/room$/, SLOW);
    await roomOpen(page);

    await page.goBack();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await roomClosed(page);
    await expect(roomOrigin(page)).toBeInViewport();

    await page.goForward();
    await expect(page).toHaveURL(/\/room$/, SLOW);
    await roomOpen(page);
    await backLink(page).click();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await roomClosed(page);
  });

  test('a modifier click opens /room in a new tab and leaves this page alone', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      clickRoomTrigger(page, { modifiers: ['ControlOrMeta'] }),
    ]);
    await tab.waitForLoadState();
    expect(new URL(tab.url()).pathname).toBe('/room');
    await expect(page).toHaveURL(/\/$/);
    await expect(stage(page)).toHaveCount(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the room swaps in and out at once', async ({ page }) => {
      await page.goto('/');
      await reactReady(page, isPhone(page) ? '[data-room-menu]' : 'header [data-room-trigger]');
      await watchZoom(page);
      await clickRoomTrigger(page);
      await expect(page).toHaveURL(/\/room$/, SLOW);
      await roomOpen(page);
      await backLink(page).click();
      await expect(page).toHaveURL(/\/$/, SLOW);
      await roomClosed(page);
      await expect(roomOrigin(page)).toBeFocused();
      expect(await zoomed(page)).toBe(false);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('is a plain link to the room, open over the Work page', async ({ page }) => {
      // The phone menu needs JavaScript to open; the header button is a plain link on desktop.
      test.skip(isPhone(page), 'the phone menu needs JavaScript');
      await page.goto('/');
      await page.getByRole('link', { name: 'Step into my room' }).click();
      await expect(page).toHaveURL(/\/room$/);
      await expect(stage(page)).toHaveAttribute('data-state', 'open');
      await expect(stage(page).locator('img[src*="room-preview"]').first()).toBeVisible();
      await expect(backLink(page)).toHaveAttribute('href', '/');
      await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    });
  });
});

test.describe('the nav button', () => {
  test('opens the room from any page; the back link returns to that page', async ({ page }) => {
    await page.goto('/life');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
    if (isPhone(page)) {
      await reactReady(page, '[data-room-menu]');
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('dialog').getByRole('link', { name: 'Step into my room' }).click();
    } else {
      await reactReady(page, 'header [data-room-trigger]');
      await page.getByRole('link', { name: 'Step into my room' }).click();
    }
    await expect(page).toHaveURL(/\/room$/, SLOW);
    await roomOpen(page);
    await expect(roomGroup(page)).toBeVisible();
    await expect(backLink(page)).toHaveAttribute('href', '/life');

    await backLink(page).click();
    await expect(page).toHaveURL(/\/life$/, SLOW);
    await roomClosed(page);
    await expect(heading).toBeVisible();
    await expect(heading).not.toHaveText('The room');
    // Focus goes back to what the room shrank into: the nav button, or the phone's menu button.
    await expect(
      page.locator(isPhone(page) ? '[data-room-menu]' : 'header [data-room-trigger]'),
    ).toBeFocused();
  });
});

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await disableWebGL(page);
  });

  test('the still fills the screen with named buttons that work', async ({ page }) => {
    await page.goto('/room');
    const still = stage(page).locator('img[src*="room-preview"]').first();
    await expect(still).toBeVisible();
    const viewport = page.viewportSize();
    const box = await still.boundingBox();
    if (box && viewport) {
      expect(box.width).toBeGreaterThanOrEqual(viewport.width - 1);
      expect(box.height).toBeGreaterThanOrEqual(viewport.height - 1);
    }
    await expect(backLink(page)).toBeVisible();
    // The still is cover-fitted, so on a narrow phone screen objects outside the crop get no
    // button (records and bike stay in view; the text pages still reach everything).
    const inView = isPhone(page) ? ['Music', 'Moves'] : OBJECTS.map((object) => object.label);
    for (const label of inView) {
      const button = hotspot(page, label);
      await expect(button).toBeVisible();
      await expect(button).toHaveText(label);
      expect(await opacity(button)).toBe('1');
    }
    await hotspot(page, 'Moves').click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Moves' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(hotspot(page, 'Moves')).toBeFocused();
  });

  test('no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/room');
    await expect(hotspot(page, 'Moves')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('never downloads three.js', async ({ page }) => {
    const scripts: string[] = [];
    page.on('response', async (response) => {
      if (response.request().resourceType() === 'script') {
        scripts.push(await response.text().catch(() => ''));
      }
    });
    await page.goto('/room');
    await expect(hotspot(page, 'Moves')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(scripts.some((body) => body.includes('WebGLRenderer'))).toBe(false);
  });
});

test('control: the signature check does see three.js when the room loads', async ({ page }) => {
  let found = false;
  const pending: Promise<void>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() !== 'script') return;
    pending.push(
      response
        .text()
        .then((body) => {
          if (body.includes('WebGLRenderer')) found = true;
        })
        .catch(() => {}),
    );
  });
  await roomDrawn(page);
  await Promise.all(pending);
  expect(found).toBe(true);
});

// Phones only: a desktop builds the room on every page once it has loaded (RoomStage), so
// three.js is expected there. Work is not here either: it fetches the room on idle.
test.describe('subpages on a phone', () => {
  for (const path of SUBPAGES) {
    test(`${path} loads no three.js`, async ({ page }) => {
      test.skip(!isPhone(page), 'desktop builds the room ahead of time');
      let count = 0;
      const pending: Promise<void>[] = [];
      page.on('response', (response) => {
        if (response.request().resourceType() !== 'script') return;
        pending.push(
          response
            .text()
            .then((body) => {
              if (body.includes('WebGLRenderer')) count += 1;
            })
            .catch(() => {}),
        );
      });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await Promise.all(pending);
      expect(count).toBe(0);
    });
  }
});
