import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/projects', '/projects/mockr', '/moves', '/music', '/now', '/room'];
const NAV = [
  { label: 'About', path: '/' },
  { label: 'Projects', path: '/projects' },
  { label: 'Moves', path: '/moves' },
  { label: 'Music', path: '/music' },
  { label: 'Now', path: '/now' },
];

function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 900;
}

test.describe('home without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows name, role, about, path, room prompt, the half-and-half block and footer links', async ({
    page,
  }) => {
    await page.goto('/');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('Aela');
    await expect(h1).toContainText('Bhagya Charan');
    await expect(page.getByText('Full-stack developer building AI-first products.')).toBeVisible();

    // The about block: the tools I use (no paragraph) and the two links.
    const about = page.getByRole('region', { name: 'About' });
    await expect(about.getByRole('heading', { name: 'Tools I use' })).toBeVisible();
    // Tags on desktop, one plain line per group on phones: whichever is shown.
    await expect(
      about
        .getByText(/TypeScript/)
        .locator('visible=true')
        .first(),
    ).toBeVisible();

    // The path, on the blue field under the first screen: school, internship and the current job in one
    // ordered list; no separate work or education sections.
    const path = page.getByRole('region', { name: 'Path' }).getByRole('list').first();
    await expect(path.getByText(/B V Raju Institute/)).toBeVisible();
    await expect(path.getByText('Developer Intern')).toBeVisible();
    await expect(path.getByText(/Present/)).toBeVisible();
    await expect(path.getByText("What's next?")).toBeVisible();
    await expect(page.getByRole('region', { name: 'Work' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Education' })).toHaveCount(0);
    await expect(page.getByText('Outside work')).toHaveCount(0);

    // Plain contact and resume links under the tools.
    await expect(about.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      /^mailto:/,
    );
    // The resume link shows only once public/resume.pdf exists.
    await expect(about.getByRole('link', { name: 'Resume' })).toHaveCount(
      existsSync('public/resume.pdf') ? 1 : 0,
    );

    await expect(page.locator('[data-room-prompt]')).toHaveAttribute('href', '/room');

    const projects = page.getByRole('region', { name: 'Selected projects' });
    await expect(projects.getByRole('link', { name: /Mockr/ })).toHaveAttribute(
      'href',
      '/projects/mockr',
    );
    await expect(projects.getByRole('link', { name: 'See all projects' })).toHaveAttribute(
      'href',
      '/projects',
    );

    const clock = page.getByRole('region', { name: 'Off the clock' });
    await expect(clock.getByRole('heading', { name: 'Music' })).toBeVisible();
    await expect(clock.getByRole('link', { name: 'See all trips and rides' })).toHaveAttribute(
      'href',
      '/moves',
    );
    await expect(clock.getByRole('link', { name: 'See all music' })).toHaveAttribute(
      'href',
      '/music',
    );

    const footer = page.getByRole('navigation', { name: 'Elsewhere' });
    await expect(footer.getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:/);
    await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\//,
    );
    await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.linkedin\.com\//,
    );
    await expect(footer.getByRole('link', { name: 'X', exact: true })).toHaveAttribute(
      'href',
      /^https:\/\/x\.com\//,
    );
  });

  test('renders no placeholder links', async ({ page }) => {
    for (const path of ['/', '/projects/mockr', '/moves']) {
      await page.goto(path);
      await expect(page.locator('a[href="#"]')).toHaveCount(0);
    }
  });
});

test('the room is built ahead of time on desktop only, hidden and out of reach', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  // Never on stage until it is opened.
  await expect(page.locator('[data-room-stage]')).toHaveCount(0);
  const warm = page.locator('[data-room-warm]');
  if (isPhone(page)) {
    // Phones build it on open: no canvas but the side dither (absent on phones anyway).
    await expect(page.locator('canvas:not([data-dither] canvas)')).toHaveCount(0);
    await expect(warm).toHaveCount(0);
    return;
  }
  // Desktop: built once the page has loaded, invisible, inert and hidden from assistive tech.
  await expect(warm.locator('canvas')).toHaveCount(1, { timeout: 15_000 });
  await expect(warm).toHaveAttribute('inert', '');
  await expect(warm).toHaveAttribute('aria-hidden', 'true');
  await expect(warm).not.toBeVisible();
  // Its terminal hotkey is off while it is put away.
  await page.keyboard.press('/');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('home has no hover preview on its projects, and the two halves share one block', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[data-preview-row]')).toHaveCount(0);
  const projects = page.getByRole('region', { name: 'Selected projects' });
  const clock = page.getByRole('region', { name: 'Off the clock' });
  const a = await projects.boundingBox();
  const b = await clock.boundingBox();
  expect(a && b).toBeTruthy();
  if (!isPhone(page)) {
    // Side by side, each about half the width.
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
    expect(Math.abs(a!.width - b!.width)).toBeLessThan(4);
  }
  await page.locator('a[href^="/projects/"]').first().hover();
  await page.mouse.move(5, 5);
  await expect(page.locator('div[aria-hidden="true"].pointer-events-none.fixed.z-50')).toHaveCount(
    0,
  );
});

test('the projects list shows a hover preview with a mouse on desktop only', async ({ page }) => {
  await page.goto('/projects');
  const row = page.locator('[data-preview-row="0"]');
  await row.scrollIntoViewIfNeeded();
  await row.hover();
  // Phones are touch and narrow: no preview box at all.
  const boxes = page.locator('div[aria-hidden="true"].pointer-events-none.fixed.z-50');
  if (isPhone(page)) {
    await expect(boxes).toHaveCount(0);
    return;
  }
  await expect(boxes).toHaveCount(1);
  await expect
    .poll(async () => boxes.evaluate((el) => getComputedStyle(el).opacity), { timeout: 3000 })
    .toBe('1');
  await page.mouse.move(5, 5);
  await page.locator('h1').first().hover();
  await expect
    .poll(async () => boxes.evaluate((el) => getComputedStyle(el).opacity), { timeout: 3000 })
    .toBe('0');
});

test('the footer line is the email link and the arrow scrolls back to the top', async ({
  page,
}) => {
  await page.goto('/projects');
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Say hello.' })).toHaveAttribute(
    'href',
    /^mailto:/,
  );
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await footer.getByRole('button', { name: 'Back to top' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);
});

test('subpages have no room links under the header', async ({ page }) => {
  for (const path of ['/projects', '/moves', '/music', '/now']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: /In the room/ })).toHaveCount(0);
  }
});

test('each nav link reaches its page', async ({ page }) => {
  await page.goto('/projects');
  for (const { label, path } of NAV) {
    if (isPhone(page)) {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('dialog').getByRole('link', { name: label, exact: true }).click();
    } else {
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: label, exact: true })
        .click();
    }
    // A page the dev server has not compiled yet can take longer than the default 5 s.
    await expect(page).toHaveURL(path, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('phone menu closes on Escape and returns focus', async ({ page }) => {
  test.skip(!isPhone(page), 'phone menu only');
  await page.goto('/projects');
  const button = page.getByRole('button', { name: 'Menu' });
  await button.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(button).toBeFocused();
});

test('a project page renders its write-up', async ({ page }) => {
  await page.goto('/projects/mockr');
  await expect(page.getByRole('heading', { level: 1, name: 'Mockr' })).toBeVisible();
  const article = page.locator('article');
  await expect(article).toBeVisible();
  expect((await article.innerText()).trim().length).toBeGreaterThan(40);
});

test('an unknown project slug shows the 404 page', async ({ page }) => {
  const response = await page.goto('/projects/nope');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("doesn't");
});

test('/api/health returns ok', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('no console errors on any page', async ({ page }) => {
  // Eight pages, two with the room, often compiled on demand by the dev server: allow time.
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${page.url()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
});

test('every page sits in the dashed frame with at most one blue field', async ({ page }) => {
  // /room is full-screen on purpose: no frame.
  for (const path of [...PAGES.filter((p) => p !== '/room'), '/does-not-exist']) {
    await page.goto(path);
    const rules = page.locator('[data-frame-rules] > div');
    await expect(rules, path).toHaveCount(1);
    // Dashes are drawn as a repeating gradient (longer than the browser's own dashes).
    const image = await rules.evaluate((element) => getComputedStyle(element).backgroundImage);
    expect(image, path).toContain('repeating-linear-gradient');
    // One blue field per page; home has two (About and Path).
    const fields = await page.locator('[data-field]').count();
    expect(fields, path).toBeLessThanOrEqual(path === '/' ? 2 : 1);
  }
});

test('share images: the site and a project serve a PNG named in their own metadata', async ({
  page,
  request,
}) => {
  for (const path of ['/', '/projects/mockr']) {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(image).toBeTruthy();
    // Path only: the host is SITE_URL, which may not be this server.
    const url = new URL(image ?? '');
    const response = await request.get(url.pathname + url.search);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
    const description = await page
      .locator('meta[property="og:description"]')
      .getAttribute('content');
    expect(description).toBe(
      await page.locator('meta[name="description"]').getAttribute('content'),
    );
  }
});

test('robots.txt allows crawling when NOINDEX is not set', async ({ request }) => {
  const body = await (await request.get('/robots.txt')).text();
  expect(body).not.toMatch(/Disallow: \/\s*$/m);
});
