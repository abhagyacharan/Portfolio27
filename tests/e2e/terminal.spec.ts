import { expect, test, type Page } from '@playwright/test';

// Phase 6 (spec §3.8): the room terminal as a small read-only shell.

// Headless Chromium draws with software GL, so the room is slow to start.
test.setTimeout(90_000);
const SLOW = { timeout: 45_000 };

function launcher(page: Page) {
  return page.getByRole('button', { name: /^Terminal/ });
}

function terminal(page: Page) {
  return page.getByRole('dialog', { name: 'Terminal' });
}

function input(page: Page) {
  return terminal(page).getByRole('textbox', { name: 'Command' });
}

function log(page: Page) {
  return terminal(page).getByRole('log');
}

function prompt(page: Page) {
  return terminal(page).locator('[data-terminal-prompt]');
}

async function run(page: Page, command: string) {
  await input(page).fill(command);
  await input(page).press('Enter');
}

/**
 * Opens /room and waits until the corner is live: the launcher is in the server HTML before React
 * attaches its handler, so click until the terminal opens.
 */
async function openTerminal(page: Page) {
  await page.goto('/room');
  await expect(launcher(page)).toBeVisible(SLOW);
  await expect(async () => {
    await launcher(page).click();
    await expect(terminal(page)).toBeVisible({ timeout: 1_000 });
  }).toPass(SLOW);
  await expect(input(page)).toBeFocused();
}

test.describe('terminal', () => {
  test('`/` opens it and Esc closes it, with focus back on the launcher', async ({ page }) => {
    await page.goto('/room');
    await expect(launcher(page)).toBeVisible(SLOW);
    await expect(async () => {
      await page.locator('body').press('/');
      await expect(terminal(page)).toBeVisible({ timeout: 1_000 });
    }).toPass(SLOW);
    await expect(input(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(terminal(page)).toHaveCount(0);
    // Nothing had focus when `/` was pressed: focus lands on the corner's terminal button.
    await expect(launcher(page)).toBeFocused();
  });

  test('the button opens it; Esc returns focus to the button', async ({ page }) => {
    await openTerminal(page);
    // No "try: …" hint line.
    await expect(terminal(page)).not.toContainText('try:');
    await page.keyboard.press('Escape');
    await expect(terminal(page)).toHaveCount(0);
    await expect(launcher(page)).toBeFocused();
  });

  test('ls, cd into a folder (the prompt follows), cat a file', async ({ page }) => {
    await openTerminal(page);
    await expect(prompt(page)).toHaveText('guest@room:~$');

    await run(page, 'ls');
    await expect(log(page)).toContainText('projects/');
    await expect(log(page)).toContainText('about.md');

    await run(page, 'cd moves');
    await expect(prompt(page)).toHaveText('guest@room:~/moves$');
    await run(page, 'pwd');
    await expect(log(page)).toContainText('/home/guest/moves');
    await run(page, 'cd ..');
    await expect(prompt(page)).toHaveText('guest@room:~$');

    await run(page, 'cat work.md');
    await expect(log(page)).toContainText('# Work');
  });

  test('shell errors and a typo suggestion', async ({ page }) => {
    await openTerminal(page);
    await run(page, 'cd about.md');
    await expect(log(page)).toContainText('cd: not a directory: about.md');
    await expect(prompt(page)).toHaveText('guest@room:~$');

    await run(page, 'cat projects');
    await expect(log(page)).toContainText('cat: projects: Is a directory');

    await run(page, 'cd mvoes');
    await expect(log(page)).toContainText('cd: no such file or directory: mvoes');
    await expect(log(page)).toContainText('did you mean: cd moves?');
    // Offered, not run.
    await expect(prompt(page)).toHaveText('guest@room:~$');

    await run(page, 'foo');
    await expect(log(page)).toContainText('command not found: foo');
  });

  test('Tab completes paths and lists several matches', async ({ page }) => {
    await openTerminal(page);
    await input(page).fill('cd pro');
    await input(page).press('Tab');
    await expect(input(page)).toHaveValue('cd projects/');
    // Focus stays in the field, so Enter runs the command instead of closing the terminal.
    await expect(input(page)).toBeFocused();
    await input(page).press('Enter');
    await expect(terminal(page)).toBeVisible();
    await input(page).fill('cd ~');
    await input(page).press('Enter');

    await input(page).fill('ls m');
    await input(page).press('Tab');
    await expect(log(page)).toContainText('moves/  music/');
    await expect(input(page)).toHaveValue('ls m');
  });

  test('`open projects` opens the Projects panel in the room', async ({ page }) => {
    await openTerminal(page);
    await run(page, 'open projects');
    await expect(terminal(page)).toHaveCount(0);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Projects' })).toBeVisible();
  });

  test('Ctrl+L clears the screen', async ({ page }) => {
    await openTerminal(page);
    await run(page, 'whoami');
    await expect(log(page)).toContainText('guest');
    await input(page).press('Control+l');
    await expect(log(page)).toBeEmpty();
  });

  test('blurs the room behind it', async ({ page }) => {
    await openTerminal(page);
    const filter = await page
      .locator('[data-terminal-overlay]')
      .evaluate((element) => getComputedStyle(element).backdropFilter);
    expect(filter).toContain('blur');
  });

  test('fits the screen', async ({ page }) => {
    await openTerminal(page);
    await run(page, 'cd moves/rides');
    const box = await terminal(page).boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    // The input stays usable next to (or under) a long prompt.
    const field = await input(page).boundingBox();
    expect(field && field.width).toBeGreaterThan(80);
    // Nothing scrolls sideways.
    const overflow = await terminal(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
