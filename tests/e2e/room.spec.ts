import { expect, test, type Locator, type Page } from '@playwright/test';

const OBJECTS = [
  { id: 'shelf', label: 'About', href: '/' },
  { id: 'records', label: 'Music', href: '/music' },
  { id: 'bike', label: 'Moves', href: '/moves' },
  { id: 'desk', label: 'Projects', href: '/projects' },
  { id: 'corkboard', label: 'Now', href: '/now' },
] as const;

const SUBPAGES = ['/projects', '/moves', '/music', '/now'];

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
  test('fills the viewport with no site header or frame; the back link goes home', async ({
    page,
  }) => {
    await page.goto('/room');
    const viewport = page.viewportSize();
    const box = await page.locator('main').boundingBox();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box).toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height });
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await expect(page.locator('[data-frame-rules]')).toHaveCount(0);
    await expect(page.locator('footer')).toHaveCount(0);

    const back = backLink(page);
    await expect(back).toBeVisible();
    const backBox = await back.boundingBox();
    expect(backBox).toBeTruthy();
    if (!backBox) return;
    // Top right, inside the screen.
    expect(backBox.y).toBeLessThan(viewport.height / 4);
    expect(backBox.x + backBox.width).toBeLessThanOrEqual(viewport.width);
    expect(backBox.x + backBox.width).toBeGreaterThan(viewport.width / 2);

    await back.click();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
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

  test('"See all" in a panel reaches its page', async ({ page }) => {
    await page.goto('/room?focus=records');
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible(SLOW);
    await panel.getByRole('link', { name: /See all/ }).click();
    await expect(page).toHaveURL(/\/music$/, SLOW);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('a subpage backlink opens the room panel', async ({ page }) => {
    await page.goto('/moves');
    await page.getByRole('link', { name: /In the room/ }).click();
    await expect(page).toHaveURL(/\/room\?focus=bike$/, SLOW);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Moves' })).toBeVisible(
      SLOW,
    );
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

test.describe('the home prompt', () => {
  test('opens the room at /room; Back returns home', async ({ page }) => {
    await page.goto('/');
    const prompt = page.locator('[data-room-prompt]');
    await expect(prompt).toHaveAttribute('href', '/room');
    await prompt.click();
    await expect(page).toHaveURL(/\/room$/, SLOW);
    await expect(backLink(page)).toBeVisible(SLOW);
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/, SLOW);
    await expect(page.locator('[data-room-prompt]')).toBeVisible();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('is a plain link to the full-screen room', async ({ page }) => {
      await page.goto('/');
      await page.locator('[data-room-prompt]').click();
      await expect(page).toHaveURL(/\/room$/);
      await expect(page.locator('img[src*="room-preview"]').first()).toBeVisible();
      await expect(backLink(page)).toHaveAttribute('href', '/');
      await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    });
  });
});

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await disableWebGL(page);
  });

  test('the still fills the screen with named buttons that work', async ({ page }) => {
    await page.goto('/room');
    const still = page.locator('img[src*="room-preview"]').first();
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

test.describe('subpages', () => {
  for (const path of ['/', ...SUBPAGES]) {
    test(`${path} loads no three.js`, async ({ page }) => {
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
