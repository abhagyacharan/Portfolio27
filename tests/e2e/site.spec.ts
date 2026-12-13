import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { firstTrip, pages, site, titleText } from './content';

const PAGES = ['/', '/projects/mockr', '/life', `/life/${firstTrip!.slug}`, '/room'];
const NAV = [
  { label: 'Work', path: '/' },
  { label: 'Life', path: '/life' },
];

function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 900;
}

test.describe('Work without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the intro, then its sections in order, and the footer links', async ({ page }) => {
    await page.goto('/');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('Aela');
    await expect(h1).toContainText('Bhagya Charan');
    await expect(page.getByText(site.role, { exact: false }).first()).toBeVisible();

    // The intro links: email, resume (only once public/resume.pdf exists), GitHub, LinkedIn.
    const header = page.locator('main header').first();
    await expect(header.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      /^mailto:/,
    );
    await expect(header.getByRole('link', { name: 'Resume' })).toHaveCount(
      existsSync('public/resume.pdf') ? 1 : 0,
    );
    await expect(header.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\//,
    );
    await expect(header.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.linkedin\.com\//,
    );

    // The sections, in order.
    // (The project rows are headings too, so keep only the section titles.)
    const sections = [
      "Things I've built",
      'Tools I build with',
      'What I believe',
      'Path',
      'Currently',
    ];
    const headings = await page.getByRole('heading', { level: 2 }).allTextContents();
    expect(headings.filter((text) => sections.includes(text))).toEqual(sections);
    await expect(page.locator('#projects')).toBeAttached();

    const projects = page.getByRole('region', { name: "Things I've built" });
    await expect(projects.getByRole('link', { name: /Mockr/ })).toHaveAttribute(
      'href',
      '/projects/mockr',
    );
    // A placeholder row for the project in progress: no link.
    await expect(projects.getByText('Health insurance RAG')).toBeVisible();
    await expect(projects.getByRole('link', { name: /Health insurance RAG/ })).toHaveCount(0);

    // The path: school, internship and the current job in one ordered list.
    const path = page.getByRole('region', { name: 'Path' });
    await expect(path.getByText(/B V Raju Institute/)).toBeVisible();
    await expect(path.getByText('Developer Intern').first()).toBeVisible();
    await expect(path.getByText(/2025 – now/i).first()).toBeVisible();
    await expect(path.getByText("What's next?")).toBeVisible();

    await expect(page.getByRole('region', { name: 'What I believe' })).toContainText('taste');
    // Currently has no link: the Now page is gone.
    const currently = page.getByRole('region', { name: 'Currently' });
    await expect(currently.getByRole('link')).toHaveCount(0);

    // The home room card is gone: the room opens from the header button.
    await expect(page.locator('[data-room-prompt]')).toHaveCount(0);

    const pages = page.getByRole('navigation', { name: 'Pages' });
    await expect(pages.getByRole('link')).toHaveText(['Work', 'Life']);
    await expect(pages.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/');
    await expect(pages.getByRole('link', { name: 'Life' })).toHaveAttribute('href', '/life');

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
    for (const path of ['/', '/projects/mockr', '/life']) {
      await page.goto(path);
      await expect(page.locator('a[href="#"]')).toHaveCount(0);
    }
  });
});

test.describe('Life without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows its header and the rides, music and off-the-clock sections in order', async ({
    page,
  }) => {
    await page.goto('/life');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      titleText(pages.life.title),
    );
    const { rides, music, clock } = pages.life.sections;
    for (const name of [rides, music, clock]) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    const order = await page.evaluate(() =>
      ['rides', 'music', 'off-the-clock'].map(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1,
      ),
    );
    expect(order.every((top) => top >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    await expect(page.getByText('Badminton', { exact: true })).toBeVisible();
    await expect(page.locator('main a[href^="/life/"]').first()).toBeVisible();
  });
});

test.describe('the nav', () => {
  test('has Work and Life, not Now, with the active one marked', async ({ page }) => {
    test.skip(isPhone(page), 'phones show one switch button instead (tested below)');
    await page.goto('/');
    const header = page.locator('header').first();
    const nav = header.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link')).toHaveText(['Work', 'Life']);
    await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/');
    await expect(nav.getByRole('link', { name: 'Life' })).toHaveAttribute('href', '/life');
    await expect(nav.getByRole('link', { name: 'Now' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Life' })).not.toHaveAttribute('aria-current');
  });

  test('marks Work on a project page and Life on a ride page', async ({ page }) => {
    test.skip(isPhone(page), 'phones show one switch button instead (tested below)');
    const cases = [
      { path: '/projects/mockr', on: 'Work', off: 'Life' },
      { path: '/life', on: 'Life', off: 'Work' },
      { path: '/life/chikmagalur', on: 'Life', off: 'Work' },
    ];
    for (const { path, on, off } of cases) {
      await page.goto(path);
      const nav = page.locator('header').first().getByRole('navigation', { name: 'Main' });
      await expect(nav.getByRole('link', { name: on, exact: true }), path).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(nav.getByRole('link', { name: off, exact: true }), path).not.toHaveAttribute(
        'aria-current',
      );
    }
  });

  test('stays on Work while the room is open', async ({ page }) => {
    await page.goto('/room');
    // The nav is hidden under the room; the page beneath still marks Work (checked without the
    // room's inert layer by reading the attribute).
    await expect(page.locator('header a[href="/"][aria-current="page"]')).toHaveCount(1);
  });
});

test.describe('redirects from the old pages', () => {
  const cases = [
    { from: '/projects', to: '/#projects' },
    { from: '/moves', to: '/life' },
    { from: '/moves/chikmagalur', to: '/life/chikmagalur' },
    { from: '/music', to: '/life#music' },
    { from: '/about', to: '/' },
    { from: '/now', to: '/#work-currently' },
  ];
  for (const { from, to } of cases) {
    test(`${from} goes to ${to} for good`, async ({ request, page }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()['location']).toBe(to);
      // A browser ends up on the target page.
      await page.goto(from);
      const target = new URL(to, 'http://localhost');
      await expect(page).toHaveURL((url) => url.pathname === target.pathname);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    });
  }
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

test('the projects on Work show a hover preview with a mouse on desktop only', async ({ page }) => {
  await page.goto('/');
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
  await page.goto('/life');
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
  for (const path of ['/life', '/projects/mockr']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: /In the room/ })).toHaveCount(0);
  }
});

test('each nav link reaches its page', async ({ page }) => {
  await page.goto('/projects/mockr');
  // Phones start on Work, where the switch button says Life, so they go to Life first.
  const order = isPhone(page) ? [...NAV].reverse() : NAV;
  for (const { label, path } of order) {
    // Phones: the one switch button names the other page; desktop: the nav links.
    const scope = isPhone(page)
      ? page.locator('header').first()
      : page.getByRole('navigation', { name: 'Main' });
    await scope.getByRole('link', { name: label, exact: true }).click();
    // A page the dev server has not compiled yet can take longer than the default 5 s.
    await expect(page).toHaveURL(path, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('phones switch between Work and Life with one button that names the other page', async ({
  page,
}) => {
  test.skip(!isPhone(page), 'phone header only');
  const header = page.locator('header').first();
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveCount(0);
  for (const { path, other, href } of [
    { path: '/', other: 'Life', href: '/life' },
    { path: '/projects/mockr', other: 'Life', href: '/life' },
    { path: '/life', other: 'Work', href: '/' },
    { path: `/life/${firstTrip!.slug}`, other: 'Work', href: '/' },
  ]) {
    await page.goto(path);
    await expect(header.getByRole('navigation', { name: 'Main' }), path).toBeHidden();
    const toggle = header.getByRole('link', { name: other, exact: true });
    await expect(toggle, path).toBeVisible();
    await expect(toggle, path).toHaveAttribute('href', href);
  }
});

test('phones show the room as a door button beside the theme switch', async ({ page }) => {
  test.skip(!isPhone(page), 'phone header only');
  await page.goto('/life');
  const room = page.locator('header [data-room-trigger]:visible');
  await expect(room).toHaveCount(1);
  await expect(room).toHaveAccessibleName('Step into my room');
  await expect(room).toHaveAttribute('href', '/room');
  // Nothing in the header spills past the screen.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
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
    // One blue field per page; Work has one (Path); a ride page has two (its dates and distance).
    const fields = await page.locator('[data-field]').count();
    expect(fields, path).toBeLessThanOrEqual(path.startsWith('/life/') ? 2 : 1);
  }
});

test('share images: the site and a project serve a PNG named in their own metadata', async ({
  page,
  request,
}) => {
  for (const path of ['/', '/life', '/projects/mockr']) {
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
