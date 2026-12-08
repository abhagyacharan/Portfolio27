import { expect, test, type Page } from '@playwright/test';

// Phase 3: the clock and light toggle in the room corner, and the terminal.

// Headless Chromium draws with software GL, so the room is slow to start.
test.setTimeout(90_000);
const SLOW = { timeout: 45_000 };

/**
 * The room lives only at /room (full-screen); home has the prompt that opens it. Takes the page
 * so the terminal tests below keep their call shape.
 */
function roomPath(page: Page): string {
  void page;
  return '/room';
}

function launcher(page: Page) {
  return page.getByRole('button', { name: /^Terminal/ });
}

/**
 * The launcher is in the server HTML, so it can be visible before React attaches its click
 * handler. The clock renders only after hydration (it reads the time in an effect), so once it
 * shows, the corner is live.
 */
async function roomReady(page: Page) {
  await page.goto(roomPath(page));
  await expect(page.locator('time', { hasText: /in Hyderabad$/ })).toBeVisible(SLOW);
  await expect(launcher(page)).toBeVisible();
}

function terminal(page: Page) {
  return page.getByRole('dialog', { name: 'Terminal' });
}

async function run(page: Page, command: string) {
  const input = terminal(page).getByRole('textbox', { name: 'Command' });
  await input.fill(command);
  await input.press('Enter');
}

test.describe('room corner', () => {
  test('shows the time in Hyderabad', async ({ page }) => {
    await page.goto(roomPath(page));
    const clock = page.locator('time', { hasText: /in Hyderabad$/ });
    await expect(clock).toBeVisible(SLOW);
    await expect(clock).toHaveText(/^\d{1,2}:\d{2} (am|pm) in Hyderabad$/);
    await expect(clock).toHaveAttribute('datetime', /^\d{2}:\d{2}$/);
  });

  test('the light toggle cycles through the looks and back to auto', async ({ page }) => {
    await page.goto(roomPath(page));
    const toggle = page.getByRole('button', { name: /^Light: Auto/ });
    await expect(toggle).toBeVisible(SLOW);
    const seen: string[] = [];
    const button = page.getByRole('button', { name: /^Light: / });
    for (let i = 0; i < 5; i++) {
      await button.click();
      seen.push((await button.textContent()) ?? '');
    }
    expect(seen).toEqual([
      'Light: Morning',
      'Light: Day',
      'Light: Evening',
      'Light: Night',
      'Light: Auto',
    ]);
  });
});

test.describe('terminal', () => {
  test('/ opens it; help, ls, an unknown command and exit work; focus lands on the button', async ({
    page,
  }) => {
    await roomReady(page);
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('/');
    await expect(terminal(page)).toBeVisible();
    await expect(terminal(page).getByRole('textbox', { name: 'Command' })).toBeFocused();

    await run(page, 'help');
    await expect(terminal(page).getByRole('log')).toContainText('list the sections');

    await run(page, 'ls');
    await expect(terminal(page).getByRole('log')).toContainText('projects');

    await run(page, 'nope');
    await expect(terminal(page).getByRole('log')).toContainText('command not found: nope');

    await run(page, 'exit');
    await expect(terminal(page)).toHaveCount(0);
    // Nothing had focus when `/` was pressed: focus lands on the corner's terminal button.
    await expect(launcher(page)).toBeFocused();
  });

  test('the corner button opens it; Esc closes it and focus returns', async ({ page }) => {
    await roomReady(page);
    const button = launcher(page);
    await button.click();
    await expect(terminal(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(terminal(page)).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('`open projects` opens the Projects panel in the room', async ({ page }) => {
    await roomReady(page);
    await launcher(page).click();
    await run(page, 'open projects');
    await expect(terminal(page)).toHaveCount(0);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Projects' })).toBeVisible();
  });

  test('`/` typed in the terminal is a character, not a second terminal', async ({ page }) => {
    await roomReady(page);
    await launcher(page).click();
    const input = terminal(page).getByRole('textbox', { name: 'Command' });
    await input.pressSequentially('a/b');
    await expect(input).toHaveValue('a/b');
  });

  test('fits the screen', async ({ page }) => {
    await roomReady(page);
    await launcher(page).click();
    const box = await terminal(page).boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  });
});

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        // eslint-disable-next-line prefer-rest-params -- forwards every argument unchanged
        return original.apply(this, arguments as never);
      } as typeof original;
    });
  });

  test('the clock and the terminal still work; there is no light toggle', async ({ page }) => {
    await page.goto(roomPath(page));
    await expect(page.locator('time', { hasText: /in Hyderabad$/ })).toBeVisible(SLOW);
    await expect(launcher(page)).toBeVisible();
    await expect(page.getByRole('button', { name: /^Light: / })).toHaveCount(0);
    await launcher(page).click();
    await run(page, 'open music');
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Music' })).toBeVisible();
  });
});

// Phase 4: with no credentials (as in CI and this checkout), every live source shows its fallback.
test.describe('live data fallbacks', () => {
  test('the terminal prints the fallback lines for git log, stats and play', async ({ page }) => {
    await roomReady(page);
    await launcher(page).click();
    const log = terminal(page).getByRole('log');
    await run(page, 'git log');
    await expect(log).toContainText('Live commits from GitHub show up here soon.');
    await run(page, 'stats');
    await expect(log).toContainText('Runs and rides sync from Strava soon.');
    await run(page, 'play');
    await expect(log).not.toContainText('Nothing on the turntable yet');
  });

  test('/moves has no Strava section without data and /music no now-playing line', async ({
    page,
  }) => {
    await page.goto('/moves');
    await expect(page.getByRole('heading', { name: 'Also on Strava' })).toHaveCount(0);
    await expect(page.getByText('Powered by Strava')).toHaveCount(0);
    await page.goto('/music');
    await expect(page.getByText('Now playing')).toHaveCount(0);
  });
});
