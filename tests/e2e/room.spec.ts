import { expect, test, type Page } from '@playwright/test';

const OBJECTS = [
  { id: 'shelf', label: 'About', href: '/about' },
  { id: 'records', label: 'Music', href: '/music' },
  { id: 'bike', label: 'Moves', href: '/moves' },
  { id: 'desk', label: 'Projects', href: '/projects' },
  { id: 'corkboard', label: 'Now', href: '/now' },
] as const;

const SUBPAGES = ['/projects', '/moves', '/music', '/now', '/about'];

// Headless Chromium draws with software GL, so the room is slow to start.
test.setTimeout(90_000);
const SLOW = { timeout: 45_000 };

/** The phone's home page only shows a still with a "Step into the room" link; the room is /room. */
function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 900;
}

function roomPath(page: Page): string {
  return isPhone(page) ? '/room' : '/';
}

function hotspot(page: Page, label: string) {
  return page.getByRole('button', { name: `Open ${label}` });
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

test.describe('the room', () => {
  test('hotspots are named buttons', async ({ page }) => {
    await page.goto(roomPath(page));
    for (const { label } of OBJECTS) {
      await expect(hotspot(page, label)).toBeVisible(SLOW);
    }
  });

  test('a hotspot opens its panel; Esc closes it and focus returns', async ({ page }) => {
    await page.goto(roomPath(page));
    const button = hotspot(page, 'Projects');
    await expect(button).toBeVisible(SLOW);
    await button.click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('heading', { name: 'Projects' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('each hotspot opens the right heading', async ({ page }) => {
    await page.goto(roomPath(page));
    for (const { label } of OBJECTS) {
      const button = hotspot(page, label);
      await expect(button).toBeVisible(SLOW);
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog').getByRole('heading', { name: label })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  });

  test('/?focus=bike opens Moves on load', async ({ page }) => {
    await page.goto(`${roomPath(page)}?focus=bike`);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Moves' })).toBeVisible(
      SLOW,
    );
  });

  test('"See all" in a panel reaches its page', async ({ page }) => {
    await page.goto(`${roomPath(page)}?focus=records`);
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible(SLOW);
    await panel.getByRole('link', { name: /See all/ }).click();
    await expect(page).toHaveURL(/\/music$/, SLOW);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('a subpage backlink opens the room panel', async ({ page }) => {
    await page.goto('/moves');
    await page.getByRole('link', { name: /In the room/ }).click();
    await expect(page).toHaveURL(/\/\?focus=bike$/, SLOW);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Moves' })).toBeVisible(
      SLOW,
    );
  });

  for (const path of ['/', '/room']) {
    test(`no console errors on ${path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await page.goto(path);
      if (path === roomPath(page)) await expect(hotspot(page, 'Projects')).toBeVisible(SLOW);
      else await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1500);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await disableWebGL(page);
  });

  test('the still and its hotspot buttons work', async ({ page }) => {
    await page.goto(roomPath(page));
    await expect(page.locator('img[src*="room-preview"]').first()).toBeVisible();
    // The still is cover-fitted, so on a narrow phone screen objects outside the crop get no
    // visible dot (records and bike stay in view; the text pages still reach everything).
    const inView = isPhone(page) ? ['Music', 'Moves'] : OBJECTS.map((object) => object.label);
    for (const label of inView) {
      await expect(hotspot(page, label)).toBeVisible();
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
    await page.goto(roomPath(page));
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
  await page.goto(roomPath(page));
  await expect(hotspot(page, 'Projects')).toBeVisible(SLOW);
  await Promise.all(pending);
  expect(found).toBe(true);
});

test.describe('subpages', () => {
  for (const path of SUBPAGES) {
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
