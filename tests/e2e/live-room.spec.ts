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
  test('/moves has no Strava section without data and /music no now-playing line', async ({
    page,
  }) => {
    await page.goto('/moves');
    await expect(page.getByRole('heading', { name: 'Also on Strava' })).toHaveCount(0);
    await expect(page.getByText('Powered by Strava')).toHaveCount(0);
    // Only when the server has no live track (no LISTENBRAINZ_USER, or nothing played).
    const live = (await (await page.request.get('/api/track')).json()) as { track: unknown };
    if (live.track === null) {
      await page.goto('/music');
      await expect(page.getByText('Now playing')).toHaveCount(0);
    }
  });

  test('/music picks up a new song by itself, without a reload', async ({ page }) => {
    await page.clock.install();
    let title = 'A Brand New Song';
    await page.route('**/api/track', (route) =>
      route.fulfill({ json: { track: { title, artist: 'Someone', nowPlaying: true } } }),
    );
    // Asked once on load (the page itself may be a minute old)...
    await page.goto('/music');
    await expect(page.getByText('A Brand New Song')).toBeVisible();
    await expect(page.getByText('Now playing')).toBeVisible();
    // ...then every 15 s.
    title = 'The Next Song';
    await page.clock.runFor(16_000);
    await expect(page.getByText('The Next Song')).toBeVisible();
  });
});
