import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { demos, firstTrip, pages, site, titleText } from './content';

const PAGES = ['/', '/projects/mockr', '/life', `/life/${firstTrip!.slug}`];
const NAV = [
  { label: 'Work', path: '/' },
  { label: 'Life', path: '/life' },
];

// Everything here holds with the parts at rest; parts.spec.ts covers them moving.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('Work without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the intro, then its sections in order, and the footer links', async ({ page }) => {
    await page.goto('/');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('Aela');
    await expect(h1).toContainText('Bhagya Charan');
    await expect(page.getByText(site.role).filter({ visible: true })).toHaveCount(1);

    // The intro links: email, resume (only once public/resume.pdf exists), GitHub, LinkedIn.
    const header = page.locator('main section').first();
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
      'Path',
      'What I believe',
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
    await expect(projects.getByRole('heading', { name: 'Health insurance RAG' })).toBeVisible();
    await expect(projects.getByRole('link', { name: /Health insurance RAG/ })).toHaveCount(0);

    // The path: school, internship and the current job in one ordered list.
    const path = page.getByRole('region', { name: 'Path' });
    // (The words on a bar are there twice, the copy in the bar's own colour.)
    await expect(
      path
        .getByText(/B V Raju Institute/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await expect(path.getByRole('heading', { name: /^B\.Tech/ })).toHaveCount(1);
    await expect(path.getByText('Developer Intern').first()).toBeVisible();
    await expect(path.getByText(/2025 – now/i).first()).toBeVisible();
    await expect(path.getByText("What's next?")).toBeVisible();

    await expect(page.getByRole('region', { name: 'What I believe' })).toContainText('taste');
    // What can be used says so.
    for (const { clue } of [
      demos.ledge,
      demos.trackr,
      demos.portfolio,
      demos.mockr,
      demos.calorease,
    ])
      await expect(page.getByText(clue).filter({ visible: true })).toHaveCount(1);
    const tools = page.getByRole('region', { name: 'Tools I build with' });
    await expect(
      tools.getByText(/^(Hover over|Tap) a project/).filter({ visible: true }),
    ).toHaveCount(1);
    // The commit history is only there when GitHub is connected, and leads nowhere else.
    const commits = page.locator('#commits');
    await expect(commits.locator('a:not([href^="https://github.com/"])')).toHaveCount(0);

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
});

test.describe('redirects from the old pages', () => {
  const cases = [
    { from: '/projects', to: '/#projects' },
    { from: '/moves', to: '/life' },
    { from: '/moves/chikmagalur', to: '/life/chikmagalur' },
    { from: '/music', to: '/life#music' },
    { from: '/about', to: '/' },
    { from: '/now', to: '/#work-currently' },
    { from: '/room', to: '/', status: 307 },
  ];
  for (const { from, to, status = 308 } of cases) {
    test(`${from} goes to ${to}`, async ({ request, page }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(status);
      expect(response.headers()['location']).toBe(to);
      // A browser ends up on the target page.
      await page.goto(from);
      const target = new URL(to, 'http://localhost');
      await expect(page).toHaveURL((url) => url.pathname === target.pathname);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    });
  }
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

test('each nav link reaches its page', async ({ page }) => {
  await page.goto('/projects/mockr');
  for (const { label, path } of NAV) {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: label, exact: true })
      .click();
    // A page the dev server has not compiled yet can take longer than the default 5 s.
    await expect(page).toHaveURL(path, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('nothing spills past the side of the screen', async ({ page }) => {
  for (const path of [...PAGES, '/does-not-exist']) {
    await page.goto(path);
    const spill = await page.evaluate(() => {
      window.scrollTo(200, 0);
      return window.scrollX;
    });
    expect(spill, path).toBe(0);
  }
});

test('the site is dark, whatever the system says, until light is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: pages.ui.theme.toLight }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: pages.ui.theme.toDark }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('a project page renders its write-up', async ({ page }) => {
  await page.goto('/projects/mockr');
  await expect(page.getByRole('heading', { level: 1, name: 'Mockr' })).toBeVisible();
  // Screenshots only: the working piece is on Work.
  await expect(page.getByRole('list', { name: /^Mockr/ })).toBeVisible();
  await expect(page.getByRole('group', { name: /^Mockr/ })).toHaveCount(0);
  const article = page.locator('article');
  await expect(article).toBeVisible();
  expect((await article.innerText()).trim().length).toBeGreaterThan(40);
});

test('the bar under the screenshots shows how many there are and goes through them', async ({
  page,
}) => {
  await page.goto('/projects/ledge');
  const row = page.getByRole('list', { name: /^Ledge/ });
  const shots = row.getByRole('listitem');
  const dots = page.getByRole('button', { name: /^Screenshot \d+ of \d+$/ });
  await expect(dots).toHaveCount(await shots.count());
  const back = page.getByRole('button', { name: pages.ui.project.previousShot });
  const on = page.getByRole('button', { name: pages.ui.project.nextShot });
  await expect(back).toHaveAttribute('aria-disabled', 'true');
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await dots.last().click();
  await expect(dots.last()).toHaveAttribute('aria-current', 'true');
  await expect(shots.last()).toBeInViewport({ ratio: 0.3 });
  await expect(on).toHaveAttribute('aria-disabled', 'true');
  await back.click();
  await expect(on).toHaveAttribute('aria-disabled', 'false');
});

test('a project without a live site leads to its code instead', async ({ page }) => {
  await page.goto('/');
  const projects = page.locator('#projects article');
  const ledge = projects.filter({ has: page.getByRole('heading', { name: 'Ledge' }) });
  await expect(ledge.getByRole('link', { name: 'Live site' })).toBeVisible();
  const mockr = projects.filter({ has: page.getByRole('heading', { name: 'Mockr' }) });
  await expect(mockr.getByRole('link', { name: 'Live site' })).toHaveCount(0);
  await expect(mockr.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    /^https:\/\/github\.com\//,
  );
});

test('an unknown project slug shows the 404 page', async ({ page }) => {
  const response = await page.goto('/projects/nope');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("doesn't");
});

test('/api/health returns ok', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('the Studio is not part of the site', async ({ request }) => {
  for (const path of ['/studio', '/studio/new', '/studio/goa', '/studio/photos/photo-1.jpg']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('no console errors on any page', async ({ page }) => {
  // Four pages, often compiled on demand by the dev server: allow time.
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

test('nothing sits on top of a link or a button', async ({ page }) => {
  // The big headings have tight lines, so their boxes reach over what is above them.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/life', '/life/goa', '/projects/ledge', '/projects/this-portfolio']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const covered = await page.evaluate(() => {
      const names: string[] = [];
      for (const control of document.querySelectorAll<HTMLElement>('main a, main button')) {
        control.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const box = control.getBoundingClientRect();
        if (box.width === 0 || control.closest('[inert]')) continue;
        const style = getComputedStyle(control);
        if (style.visibility === 'hidden' || style.pointerEvents === 'none') continue;
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        if (!hit || !control.contains(hit)) {
          names.push(
            `${control.getAttribute('aria-label') ?? control.textContent} < ${hit?.tagName}.${hit?.className}`.slice(
              0,
              160,
            ),
          );
        }
      }
      return names;
    });
    expect(covered, path).toEqual([]);
  }
});
