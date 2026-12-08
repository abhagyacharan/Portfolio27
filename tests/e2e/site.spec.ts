import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/projects', '/projects/mockr', '/moves', '/music', '/now', '/about', '/room'];
const NAV = [
  { label: 'Projects', path: '/projects' },
  { label: 'Moves', path: '/moves' },
  { label: 'Music', path: '/music' },
  { label: 'Now', path: '/now' },
  { label: 'About', path: '/about' },
];

function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 900;
}

test.describe('home without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows name, role, work, projects and links', async ({ page }) => {
    await page.goto('/');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('Aela');
    await expect(h1).toContainText('Bhagya Charan');
    await expect(page.getByText('Full-stack developer building AI-first products.')).toBeVisible();
    await expect(page.getByText('Developer Intern · Accenture')).toBeVisible();
    const projects = page.getByRole('region', { name: 'Selected projects' });
    await expect(projects.getByRole('link', { name: /Mockr/ })).toHaveAttribute(
      'href',
      '/projects/mockr',
    );
  });

  test('renders no placeholder links', async ({ page }) => {
    for (const path of ['/', '/about', '/projects/mockr', '/moves']) {
      await page.goto(path);
      await expect(page.locator('a[href="#"]')).toHaveCount(0);
    }
  });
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
  await page.goto('/about');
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
  for (const path of [...PAGES, '/does-not-exist']) {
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
