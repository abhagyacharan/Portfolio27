import { expect, test } from '@playwright/test';

// /life is Life: rides and trips (each with its own page at /life/<slug>), music, off the clock.

test.describe('life', () => {
  test('/life lists rides and trips with their facts and links', async ({ page }) => {
    await page.goto('/life');
    const rides = page.locator('#rides');
    await expect(rides.getByRole('heading', { name: 'Rides and trips' })).toBeVisible();
    const hills = page.getByRole('link', { name: /Hyderabad to Ananthagiri Hills/ });
    const trip = page.getByRole('link', { name: /A weekend in Chikmagalur/ });
    await expect(hills).toBeVisible();
    await expect(trip).toBeVisible();
    await expect(hills).toContainText('112.4 km');
    // A trip shows its place and dates, not ride numbers.
    await expect(trip).toContainText('Chikmagalur, Karnataka');
    await expect(trip).toContainText('14–16 Aug 2026');
    await expect(trip).not.toContainText(/\d km/);
    await expect(trip).toHaveAttribute('href', '/life/chikmagalur');
    await expect(hills).toHaveAttribute('href', '/life/ananthagiri-hills');
    // No totals block (the blue field) and no room link.
    await expect(page.locator('[data-field]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /In the room/ })).toHaveCount(0);
  });

  test('has the music and off-the-clock sections after the rides', async ({ page }) => {
    await page.goto('/life');
    await expect(page.locator('#music').getByRole('heading', { name: 'Music' })).toBeVisible();
    await expect(page.getByText('Albums I keep coming back to')).toBeVisible();
    const clock = page.locator('#off-the-clock');
    await expect(clock.getByRole('heading', { name: 'Off the clock' })).toBeVisible();
    // The hobby rows follow the heading's section.
    await expect(page.getByText('Badminton', { exact: true })).toBeVisible();
    await expect(page.getByText('Snooker and 8-ball', { exact: true })).toBeVisible();
  });

  test('a ride row opens its page and the back link returns to the rides', async ({ page }) => {
    await page.goto('/life');
    await page.getByRole('link', { name: /A weekend in Chikmagalur/ }).click();
    await expect(page).toHaveURL(/\/life\/chikmagalur$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A weekend in Chikmagalur');
    const back = page.getByRole('link', { name: 'All trips and rides' });
    await expect(back).toHaveAttribute('href', '/life#rides');
    await back.click();
    await expect(page).toHaveURL(/\/life#rides$/);
    await expect(page.locator('#rides')).toBeInViewport();
  });

  test('a ride page shows its bike, places and photos', async ({ page }) => {
    await page.goto('/life/ananthagiri-hills');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Hyderabad to Ananthagiri Hills',
    );
    await expect(page.getByText('Triumph Speed 400')).toBeVisible();
    await expect(page.getByText('Vikarabad')).toBeVisible();
    await expect(page.getByRole('button', { name: /Open photo/ })).not.toHaveCount(0);
    await page.getByRole('link', { name: 'All trips and rides' }).click();
    await expect(page).toHaveURL(/\/life#rides$/);
  });

  test('a trip page shows its dates and places, and its photos open in a viewer', async ({
    page,
  }, testInfo) => {
    await page.goto('/life/chikmagalur');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A weekend in Chikmagalur');
    await expect(page.getByText('14–16 Aug 2026')).toBeVisible();
    await expect(page.getByText('Mullayanagiri', { exact: true })).toBeVisible();
    await expect(page.getByText('Distance')).toHaveCount(0);

    // Eight photos: six shown on desktop and four on phones, the last one a "+N more" tile.
    const phone = testInfo.project.name === 'phone';
    const photos = page.getByRole('button', { name: /Open photo/ });
    await expect(photos).toHaveCount(phone ? 4 : 6);
    await expect(photos.last()).toContainText(phone ? '+5 more' : '+3 more');
    await photos.nth(1).click();
    const viewer = page.getByRole('dialog', { name: 'Photos' });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByText('2 of 8')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(viewer.getByText('3 of 8')).toBeVisible();
    await viewer.getByRole('button', { name: 'Previous photo' }).click();
    await expect(viewer.getByText('2 of 8')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    await expect(photos.nth(1)).toBeFocused();
  });

  test('an unknown entry is a 404', async ({ page }) => {
    const response = await page.goto('/life/not-a-ride');
    expect(response?.status()).toBe(404);
  });
});
