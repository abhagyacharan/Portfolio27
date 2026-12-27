import { expect, test } from '@playwright/test';
import { firstRide, firstTrip, pages } from './content';

const ride = firstRide!;
const trip = firstTrip!;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// /life is Life: rides and trips (each with its own page at /life/<slug>), music, off the clock.

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('life', () => {
  test('/life lists rides and trips with their facts and links', async ({ page }) => {
    await page.goto('/life');
    const rides = page.locator('#rides');
    await expect(
      rides.getByRole('heading', { name: pages.life.sections.rides, exact: true }),
    ).toBeVisible();
    const rideRow = rides.getByRole('listitem').filter({ hasText: ride.title });
    const tripRow = rides.getByRole('listitem').filter({ hasText: trip.title });
    await expect(rideRow).toContainText(`${ride.distanceKm} km`);
    // A trip shows its place, not ride numbers.
    if (trip.where) await expect(tripRow).toContainText(trip.where);
    await expect(tripRow).not.toContainText(/\d km/);
    await expect(tripRow.getByRole('link')).toHaveAttribute('href', `/life/${trip.slug}`);
    await expect(rideRow.getByRole('link')).toHaveAttribute('href', `/life/${ride.slug}`);
  });

  test('has the music and off-the-clock sections after the rides', async ({ page }) => {
    await page.goto('/life');
    await expect(page.locator('#music').getByRole('heading', { name: 'Music' })).toBeVisible();
    await expect(page.getByText('Albums I keep coming back to')).toBeVisible();
    const clock = page.locator('#off-the-clock');
    await expect(clock.getByRole('heading', { name: 'Off the clock' })).toBeVisible();
    await expect(page.getByText('Badminton', { exact: true })).toBeVisible();
    await expect(page.getByText('Snooker and 8-ball', { exact: true })).toBeVisible();
  });

  test('a ride row opens its page and the back link returns to the rides', async ({ page }) => {
    await page.goto('/life');
    await page
      .getByRole('link', { name: new RegExp(escape(trip.title)) })
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`/life/${trip.slug}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(trip.title);
    const back = page.getByRole('link', { name: 'All trips and rides' });
    await expect(back).toHaveAttribute('href', '/life#rides');
    await back.click();
    await expect(page).toHaveURL(/\/life#rides$/);
    await expect(page.locator('#rides')).toBeInViewport();
  });

  test('a trip reached by keyboard is never left under the next one', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/life');
    const links = page.locator('#rides a[href^="/life/"]');
    await links.last().focus();
    for (let i = (await links.count()) - 2; i >= 0; i -= 1) {
      await page.keyboard.press('Shift+Tab');
      await expect(links.nth(i)).toBeFocused();
      await expect
        .poll(() =>
          links.nth(i).evaluate((link) => {
            const box = link.getBoundingClientRect();
            const top = document.elementFromPoint(box.left + 4, box.top + box.height / 2);
            return link.contains(top) || top === link;
          }),
        )
        .toBe(true);
    }
  });

  test('a ride page shows its bike, places and photos', async ({ page }) => {
    await page.goto(`/life/${ride.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ride.title);
    if (ride.bike) await expect(page.getByText(ride.bike).first()).toBeVisible();
    if (ride.places[0]) {
      await expect(page.getByText(ride.places[0], { exact: true })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: /Open photo/ })).not.toHaveCount(0);
    await page.getByRole('link', { name: 'All trips and rides' }).click();
    await expect(page).toHaveURL(/\/life#rides$/);
  });

  test('a trip page shows its dates and places, and its photos open in a viewer', async ({
    page,
  }) => {
    await page.goto(`/life/${trip.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(trip.title);
    if (trip.places[0]) {
      await expect(page.getByText(trip.places[0], { exact: true })).toBeVisible();
    }
    await expect(page.getByText('Distance')).toHaveCount(0);

    const total = trip.photos.length;
    test.skip(total < 3, 'the first trip needs at least three photos for this test');
    const photos = page.getByRole('button', { name: /Open photo/ });
    await expect(photos).toHaveCount(total);
    await photos.nth(1).click();
    const viewer = page.getByRole('dialog', { name: 'Photos' });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByText(`2 of ${total}`)).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(viewer.getByText(`3 of ${total}`)).toBeVisible();
    await viewer.getByRole('button', { name: 'Previous photo' }).click();
    await expect(viewer.getByText(`2 of ${total}`)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    await expect(photos.nth(1)).toBeFocused();
  });

  test('an unknown entry is a 404', async ({ page }) => {
    const response = await page.goto('/life/not-a-ride');
    expect(response?.status()).toBe(404);
  });
});
