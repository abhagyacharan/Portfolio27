import { expect, test } from '@playwright/test';

// /moves is Out and about: rides, trips and outings, each with its own page.

test.describe('moves', () => {
  test('/moves lists rides and trips with their facts and links', async ({ page }) => {
    await page.goto('/moves');
    const hills = page.getByRole('link', { name: /Hyderabad to Ananthagiri Hills/ });
    const trip = page.getByRole('link', { name: /A weekend in Chikmagalur/ });
    await expect(hills).toBeVisible();
    await expect(trip).toBeVisible();
    await expect(hills).toContainText('112.4 km');
    await expect(hills).toContainText('2 h 50 min');
    // A trip shows its place and dates, not ride numbers.
    await expect(trip).toContainText('Chikmagalur, Karnataka');
    await expect(trip).toContainText('14–16 Aug 2026');
    await expect(trip).not.toContainText(/\d km/);
    await expect(trip).toHaveAttribute('href', '/moves/chikmagalur');
    // No totals block (the blue field) and no room link: the page goes from header to entries.
    await expect(page.locator('[data-field]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /In the room/ })).toHaveCount(0);
  });

  test('a ride page shows its bike, places and photos', async ({ page }) => {
    await page.goto('/moves/ananthagiri-hills');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Hyderabad to Ananthagiri Hills',
    );
    await expect(page.getByText('Triumph Speed 400')).toBeVisible();
    await expect(page.getByText('Vikarabad')).toBeVisible();
    await expect(page.getByRole('button', { name: /Open photo/ })).not.toHaveCount(0);
    await page.getByRole('link', { name: 'All trips and rides' }).click();
    await expect(page).toHaveURL(/\/moves$/);
  });

  test('a trip page shows its dates and places, and its photos open in a viewer', async ({
    page,
  }, testInfo) => {
    await page.goto('/moves/chikmagalur');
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
    const response = await page.goto('/moves/not-a-ride');
    expect(response?.status()).toBe(404);
  });
});
