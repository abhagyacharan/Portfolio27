import { expect, test } from '@playwright/test';

// Phase 6: /moves is about rides; each ride has its own page.

test.describe('moves', () => {
  test('/moves lists the rides with numbers and links', async ({ page }) => {
    await page.goto('/moves');
    const srisailam = page.getByRole('link', { name: /Hyderabad to Srisailam/ });
    const hills = page.getByRole('link', { name: /Hyderabad to Ananthagiri Hills/ });
    await expect(srisailam).toBeVisible();
    await expect(hills).toBeVisible();
    await expect(srisailam).toContainText('232 km');
    await expect(srisailam).toContainText('5 h 30 min');
    await expect(hills).toContainText('112.4 km');
    await expect(hills).toContainText('2 h 50 min');
    await expect(srisailam).toHaveAttribute('href', '/moves/srisailam');
    // No totals block (the blue field) and no room link: the page goes from header to rides.
    await expect(page.locator('[data-field]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /In the room/ })).toHaveCount(0);
  });

  test('a ride page shows its numbers, places and photos', async ({ page }) => {
    await page.goto('/moves/srisailam');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hyderabad to Srisailam');
    await expect(page.getByText('5 h 30 min')).toBeVisible();
    await expect(page.getByText('Mannanur')).toBeVisible();
    await expect(page.getByRole('img', { name: /placeholder photo/i })).not.toHaveCount(0);
    await page.getByRole('link', { name: 'All rides' }).click();
    await expect(page).toHaveURL(/\/moves$/);
  });

  test('an unknown ride is a 404', async ({ page }) => {
    const response = await page.goto('/moves/not-a-ride');
    expect(response?.status()).toBe(404);
  });
});
