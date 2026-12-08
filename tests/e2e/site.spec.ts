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

  test('shows name, role, about, work, room prompt, teasers and footer links', async ({ page }) => {
    await page.goto('/');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('Aela');
    await expect(h1).toContainText('Bhagya Charan');
    await expect(page.getByText('Full-stack developer building AI-first products.')).toBeVisible();

    const about = page.getByRole('region', { name: 'About' });
    expect((await about.innerText()).trim().length).toBeGreaterThan(40);

    await expect(page.getByText('Developer Intern · Accenture')).toBeVisible();

    await expect(page.getByRole('link', { name: 'Step into the room' })).toHaveAttribute(
      'href',
      '/room',
    );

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
    await expect(clock.getByRole('link', { name: 'See all rides' })).toHaveAttribute(
      'href',
      '/moves',
    );
    await expect(clock.getByRole('link', { name: 'See all music' })).toHaveAttribute(
      'href',
      '/music',
    );

    await expect(
      page.getByRole('region', { name: 'Education' }).getByText(/B V Raju Institute/),
    ).toBeVisible();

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

test('home does not load the 3D room before the prompt is used', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(requests.filter((url) => /three|react-three|\/room/.test(url))).toEqual([]);
  // The header has no room link on home; the prompt is the way in.
  await expect(page.locator('header a[href="/room"]')).toHaveCount(0);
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
    .poll(async () => boxes.evaluate((el) => el.style.transform), { timeout: 3000 })
    .toMatch(/scale\(1\)/);
  await page.mouse.move(5, 5);
  await page.locator('h1').first().hover();
  await expect
    .poll(async () => boxes.evaluate((el) => el.style.transform), { timeout: 3000 })
    .toMatch(/scale\(0\)/);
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
    const style = await rules.evaluate((element) => getComputedStyle(element).borderLeftStyle);
    expect(style, path).toBe('dashed');
    expect(await page.locator('[data-field]').count(), path).toBeLessThanOrEqual(1);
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
