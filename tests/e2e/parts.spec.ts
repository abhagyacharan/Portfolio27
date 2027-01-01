import { expect, test, type Page } from '@playwright/test';
import { demos, firstTrip } from './content';

// The loose parts: they hang around the name, fly into their apps, and work once they land.

/** Whether a part sits exactly in its slot. */
const landed = (page: Page, id: string) =>
  page.locator(`[data-slot="${id}"]`).evaluate((slot) => {
    const flier = slot.querySelector<HTMLElement>('[data-flier]')!;
    return !flier.classList.contains('afloat') && flier.style.transform === '';
  });

const bringTo = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const box = element.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + box.top + box.height / 2 - window.innerHeight * 0.5,
      behavior: 'instant',
    });
  });

test('parts hang in the hero and land in their app', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  await expect(page.locator('[data-slot="ledge-plus"] .afloat')).toBeInViewport();
  for (const id of [
    'ledge-safe',
    'ledge-task',
    'ledge-plus',
    'trackr-streak',
    'trackr-weight',
    'mockr-answer',
  ]) {
    // All of its app on screen, or, where that is too tall, the part of it this one lives in.
    await page.locator(`[data-slot="${id}"]`).evaluate((slot) => {
      const app = slot.closest('[data-frame]')!.getBoundingClientRect();
      const { top } = slot.getBoundingClientRect();
      const by = Math.max(app.bottom - innerHeight, 0);
      window.scrollBy({ top: app.height > innerHeight ? top - innerHeight * 0.5 : by });
    });
    await expect.poll(() => landed(page, id), { message: id }).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('the parts all leave, one shows the way, and those of Ledge are home when it is', async ({
  page,
  isMobile,
}) => {
  test.skip(Boolean(isMobile), 'On a phone they leave by the side.');
  await page.setViewportSize({ width: 1536, height: 730 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  const ledge = ['ledge-safe', 'ledge-task', 'ledge-mood', 'ledge-plus'];
  const look = () =>
    page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-slot]')].map((slot) => {
          const box = slot.querySelector('[data-flier]')!.getBoundingClientRect();
          const seen =
            box.bottom > 64 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
          return [slot.getAttribute('data-slot')!, seen];
        }),
      ),
    );
  const land = await page
    .locator('[data-frame]')
    .first()
    .evaluate((app) => app.getBoundingClientRect().bottom + scrollY - innerHeight);
  const hung = Object.values(await look()).filter(Boolean);
  expect(hung).toHaveLength(9);
  const left = new Set<string>();
  for (let top = 0; top <= land; top += 40) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(90);
    const seen = await look();
    expect(seen['ledge-plus'], `at ${top}`).toBe(true);
    for (const id of Object.keys(seen)) if (!seen[id]) left.add(id);
  }
  expect(left.size).toBe(8);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), land);
  for (const id of ledge) await expect.poll(() => landed(page, id), { message: id }).toBe(true);
});

test('nothing of Trackr shows until Ledge is on its way out', async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), 'On a phone they come in level with their place.');
  await page.setViewportSize({ width: 1536, height: 730 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  const [whole, half] = await page
    .locator('[data-frame]')
    .first()
    .evaluate((app) => {
      const { top, bottom } = app.getBoundingClientRect();
      return [bottom + scrollY - innerHeight, (top + bottom) / 2 + scrollY - 66];
    });
  // Down the page as a person goes, so that what falls out of the hero has left it.
  for (let top = 0; top < whole!; top += 60) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(400);
  for (let top = whole!; top <= half!; top += 40) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(90);
    const seen = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot^="trackr"] .afloat')].flatMap((flier) => {
        const { left, right, top, bottom } = flier.getBoundingClientRect();
        const shows = right > 0 && left < innerWidth && bottom > 0 && top < innerHeight;
        return shows ? [flier.parentElement!.dataset.slot] : [];
      }),
    );
    expect(seen, `at ${top}`).toEqual([]);
  }
});

test('on a phone all nine hang in the hero, some over its sides, and none over what is to be read', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'fit.spec.ts has this for wide screens.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [430, 932],
    [768, 1024],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('.anchor-copy')].map((part) => ({
        id: part.parentElement!.dataset.anchor!,
        box: part.getBoundingClientRect(),
      }));
      const words = [...document.querySelectorAll('.hero-foot > *')].map((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect();
      });
      return {
        shown: parts.filter(({ box }) => box.width > 0).length,
        cut: parts.filter(({ box }) => box.left < 0 || box.right > innerWidth).length,
        over: parts.flatMap(({ id, box }) =>
          words.some(
            (word) =>
              box.left < word.right - 2 &&
              box.right > word.left + 2 &&
              box.top < word.bottom - 2 &&
              box.bottom > word.top + 2,
          )
            ? [id]
            : [],
        ),
        wide: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(found, `${width} by ${height}`).toMatchObject({ shown: 9, over: [], wide: 0 });
    expect(found.cut).toBeGreaterThan(2);
  }
});

test('the real parts take over from their pictures without a change of shape', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  await page.waitForTimeout(600);
  const changed = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-anchor]')].flatMap((anchor) => {
      const id = anchor.dataset.anchor;
      const real = document.querySelector(`[data-slot="${id}"] > .afloat`)!;
      const [a, b] = [anchor.firstElementChild!, real].map((part) => part.getBoundingClientRect());
      const off = Math.max(Math.abs(a!.width - b!.width), Math.abs(a!.height - b!.height));
      return off > 2.5 ? [`${id}: ${off.toFixed(1)}px`] : [];
    }),
  );
  expect(changed).toEqual([]);
});

test('the photos of Life back away from the cursor', async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), 'There is no cursor.');
  await page.goto('/life');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  const photo = page.locator('[data-flier].afloat').first();
  const box = (await photo.boundingBox())!;
  const pushed = () =>
    photo.evaluate((element) => parseFloat(getComputedStyle(element).translate) || 0);
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2);
  await expect.poll(pushed).toBeLessThan(-15);
  await page.mouse.move(box.x + box.width * 0.1, box.y + box.height / 2);
  await expect.poll(pushed).toBeGreaterThan(15);
});

test('a part in the hero takes you to its app', async ({ page, isMobile }) => {
  await page.goto('/');
  const part = page.locator('[data-slot="ledge-plus"] .afloat');
  await expect(part).toBeVisible();
  const box = (await part.boundingBox())!;
  const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
  await (isMobile ? page.touchscreen.tap(...at) : page.mouse.click(...at));
  await expect.poll(() => landed(page, 'ledge-plus'), { timeout: 8000 }).toBe(true);
  await expect(page.getByRole('button', { name: 'Hold to speak' })).toBeInViewport();
});

test('Enter adds what was typed while the task box still hangs in the hero', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/, { timeout: 15_000 });
  const ledge = page.getByRole('group', { name: /^Ledge/ });
  await ledge.getByRole('textbox', { name: /^Add a task/ }).focus();
  await page.keyboard.type('dentist on friday');
  await page.keyboard.press('Enter');
  await expect(ledge.getByRole('button', { name: /^Dentist/ })).toBeInViewport();
});

test.describe('the working pieces', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('Ledge only saves an expense when told to', async ({ page }) => {
    await page.goto('/');
    const ledge = page.getByRole('group', { name: /^Ledge/ });
    await expect(ledge.getByText('₹20,258 left')).toBeVisible();
    await ledge.getByRole('button', { name: 'Hold to speak' }).click();
    await ledge.getByRole('button', { name: 'Discard' }).click();
    await expect(ledge.getByText('₹20,258 left')).toBeVisible();
    await ledge.getByRole('button', { name: 'Hold to speak' }).click();
    // The second thing it hears is a task.
    await expect(ledge.getByText('4 of 5 left')).toBeVisible();
    await ledge.getByRole('button', { name: 'Save' }).click();
    await expect(ledge.getByText('5 of 6 left')).toBeVisible();
    await expect(ledge.getByRole('button', { name: /^Renew the bike insurance/ })).toBeVisible();
    await ledge.getByRole('button', { name: 'Hold to speak' }).click();
    await ledge.getByRole('button', { name: 'Save' }).click();
    await expect(ledge.getByText('₹20,078 left')).toBeVisible();
  });

  test('Ledge takes a typed task, and tasks can be ticked off', async ({ page }) => {
    await page.goto('/');
    const ledge = page.getByRole('group', { name: /^Ledge/ });
    const box = ledge.getByRole('textbox', { name: /^Add a task/ });
    await box.fill('dentist on friday at 11:30am #health');
    await box.press('Enter');
    const task = ledge.getByRole('button', { name: /^Dentist/ });
    await expect(task).toContainText('Friday, 11:30 am');
    await expect(task).toContainText('Health');
    await task.click();
    await expect(task).toHaveAttribute('aria-pressed', 'true');
    await expect(ledge.getByText('4 of 6 left')).toBeVisible();
    // With nothing typed it adds its own example.
    await ledge.getByRole('button', { name: 'Add a task', exact: true }).click();
    await expect(ledge.getByRole('button', { name: /^Book a hotel/ })).toBeVisible();
  });

  test('Trackr opens another exercise, and a better set moves its best', async ({
    page,
    isMobile,
  }) => {
    test.skip(Boolean(isMobile), 'A phone has the first exercise only.');
    await page.goto('/');
    const trackr = page.getByRole('group', { name: /^Trackr/ });
    await trackr.getByRole('button', { name: /^Bench press/ }).click();
    await expect(trackr.getByText('72.9', { exact: true })).toBeVisible();
    await expect(trackr.getByText('17.5 × 8')).toBeHidden();
    await trackr.getByRole('button', { name: 'More: Weight' }).click();
    await trackr.getByRole('button', { name: 'Log set' }).click();
    await expect(trackr.getByText('75.8', { exact: true })).toBeVisible();
    await expect(trackr.getByRole('button', { name: /^Bench press/ })).toContainText('65 × 5');
    // The first one is as it was.
    await trackr.getByRole('button', { name: /^Incline/ }).click();
    await expect(trackr.getByText('17.5 × 8')).toBeVisible();
  });

  test('Trackr flags the latest record and nothing else', async ({ page }) => {
    await page.goto('/');
    const trackr = page.getByRole('group', { name: /^Trackr/ });
    const records = trackr.getByText('PR', { exact: true });
    await expect(records).toHaveCount(1);
    await trackr.getByRole('button', { name: 'Log set' }).click();
    await expect(records).toHaveCount(1);
    await expect(trackr.getByText('3 of 4 this week')).toBeVisible();
    await trackr.getByRole('button', { name: 'More: Weight' }).click();
    await trackr.getByRole('button', { name: 'Log set' }).click();
    // The old one is a set like any other now.
    await expect(records.filter({ visible: true })).toHaveCount(1);
    await expect(trackr.getByRole('listitem').filter({ hasText: /^22\.5 × 6PR$/ })).toBeVisible();
  });

  test('on a phone every app fits the screen, whatever is done in it', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'fit.spec.ts has this for wide screens.');
    for (const [width, height] of [
      [360, 800],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const heights = () =>
        page
          .locator('#projects .fit')
          .evaluateAll((all) => all.map((app) => Math.round(app.getBoundingClientRect().height)));
      const before = await heights();
      expect(before).toHaveLength(5);
      expect(Math.max(...before)).toBeLessThan(height - 64);
      const ledge = page.getByRole('group', { name: /^Ledge/ });
      await ledge.getByRole('button', { name: 'Add a task', exact: true }).click();
      const trackr = page.getByRole('group', { name: /^Trackr/ });
      for (let i = 0; i < 3; i += 1) {
        await trackr.getByRole('button', { name: 'More: Weight' }).click();
        await trackr.getByRole('button', { name: 'Log set' }).click();
      }
      const mockr = page.getByRole('group', { name: /^Mockr/ });
      for (const { options, answer } of demos.mockr.questions) {
        await mockr.getByRole('button', { name: options[answer] }).click();
        expect(await heights(), `${width} wide`).toEqual(before);
        await mockr.getByRole('button', { name: /^(Next|View)/ }).click();
      }
      expect(await heights(), `${width} wide`).toEqual(before);
    }
  });

  test('no amount of pressing makes a demo longer', async ({ page, isMobile }) => {
    await page.goto('/');
    const ledge = page.getByRole('group', { name: /^Ledge/ });
    const trackr = page.getByRole('group', { name: /^Trackr/ });
    const heights = async () => [
      (await ledge.boundingBox())!.height,
      (await trackr.boundingBox())!.height,
    ];
    const before = await heights();
    const add = ledge.getByRole('button', { name: 'Add a task', exact: true });
    for (let i = 0; i < 12; i += 1) await add.click();
    // Each of its examples once.
    await expect(ledge.getByText(`of ${5 + demos.ledge.tasks.examples.length} left`)).toBeVisible();
    const box = ledge.getByRole('textbox', { name: /^Add a task/ });
    for (let i = 0; i < 6; i += 1) {
      await box.fill(`Something else ${i}`);
      await box.press('Enter');
    }
    await expect(ledge.getByText('of 10 left')).toBeVisible();

    if (!isMobile) await trackr.getByRole('button', { name: /^Bench press/ }).click();
    const more = trackr.getByRole('button', { name: 'More: Weight' });
    for (let i = 0; i < 16; i += 1) await more.click();
    for (let i = 0; i < 8; i += 1) {
      await more.click();
      await trackr.getByRole('button', { name: demos.trackr.log }).click();
    }
    await expect(trackr.getByRole('button', { name: demos.trackr.enough })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(await heights()).toEqual(before);
  });

  test('a long number on a dial of Trackr keeps off its buttons', async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile), 'There the buttons are under it.');
    for (const width of [1024, 1280, 1536]) {
      await page.setViewportSize({ width, height: 730 });
      await page.goto('/');
      const trackr = page.getByRole('group', { name: /^Trackr/ });
      await trackr.getByRole('button', { name: /^Bench press/ }).click();
      const more = trackr.getByRole('button', { name: 'More: Weight' });
      const gap = async (value: string) => {
        const number = (await trackr.getByText(value, { exact: true }).last().boundingBox())!;
        return (await more.boundingBox())!.x - number.x - number.width;
      };
      expect(await gap('62.5')).toBeGreaterThan(4);
      for (let i = 0; i < 16; i += 1) await more.click();
      expect(await gap('102.5')).toBeGreaterThan(4);
    }
  });

  test('Mockr asks three questions, grades each one and gives a score', async ({ page }) => {
    await page.goto('/');
    const mockr = page.getByRole('group', { name: /^Mockr/ });
    const { questions, results, right, wrong, next, finish } = demos.mockr;
    for (const [i, { question, options, answer }] of questions.entries()) {
      await expect(mockr.getByText(question)).toBeVisible();
      const last = i === questions.length - 1;
      const onward = mockr.getByRole('button', { name: last ? finish : next });
      // There is no going on without an answer.
      await expect(onward).toHaveAttribute('aria-disabled', 'true');
      // Every answer right but the last.
      const pick = last ? (answer + 1) % options.length : answer;
      await mockr.getByRole('button', { name: options[pick] }).click();
      await expect(mockr.getByText(last ? wrong : right, { exact: true })).toBeVisible();
      await onward.click();
    }
    await expect(mockr.getByText('67%')).toBeVisible();
    await mockr.getByRole('button', { name: results.again }).click();
    await expect(mockr.getByText(questions[0].question)).toBeVisible();
  });

  test('CalorEase names the dish in a photo and what it takes to burn it', async ({ page }) => {
    await page.goto('/');
    const calorease = page.getByRole('group', { name: /^CalorEase/ });
    await calorease.getByRole('button', { name: 'Fried Rice' }).click();
    await expect(calorease.getByText('To burn 130 calories you will have to:')).toBeVisible();
  });

  test('CalorEase keeps its height whatever the dish', async ({ page }) => {
    await page.goto('/');
    const calorease = page.getByRole('group', { name: /^CalorEase/ });
    const heights = new Set<number>();
    for (const { name, calories } of demos.calorease.dishes) {
      await calorease.getByRole('button', { name }).click();
      await expect(calorease.getByText(`To burn ${calories} calories`)).toBeVisible();
      heights.add(Math.round((await calorease.boundingBox())!.height));
    }
    expect([...heights]).toHaveLength(1);
  });

  /** Lying on its side: wide enough for the details, and without a mouse. */
  const TABLET = { width: 1180, height: 820 };

  test('the three details under What I believe work in the same space', async ({
    page,
    isMobile,
  }) => {
    const { passes, menu, eye } = demos.belief;
    await page.goto('/');
    const details = page.getByRole('group', { name: demos.belief.label });
    if (isMobile) {
      // A phone has the words only.
      await expect(page.getByRole('heading', { name: 'What I believe' })).toBeVisible();
      await expect(details).toHaveCount(0);
      return;
    }
    const press = (name: string) => details.getByRole('button', { name, exact: true }).click();
    const height = async () => Math.round((await details.boundingBox())!.height);
    const before = await height();

    // Four passes: only the last one can bring a task back, to where it was.
    const [, task] = passes.rows;
    const remove = details.getByRole('button', { name: passes.delete.replace('{title}', task!) });
    await remove.click();
    await expect(remove).toHaveCount(0);
    await expect(details.getByRole('button', { name: passes.undo })).toHaveCount(0);
    await press(passes.pass.replace('{n}', '4'));
    await remove.click();
    await press(passes.undo);
    await expect(remove).toBeVisible();
    await expect(details.getByRole('listitem')).toHaveText(passes.rows);
    expect(await height()).toBe(before);

    // The menu: straight for the last item of the second one.
    await press(menu.name);
    expect(await height()).toBe(before);
    const cards = details.getByRole('img').locator('.menu-card');
    for (const [name, says] of [
      [menu.most, menu.wrong],
      [menu.mine, menu.stayed],
    ] as const) {
      await press(name);
      const [a, b] = [(await cards.first().boundingBox())!, (await cards.last().boundingBox())!];
      const from = [a.x + a.width * 0.4, a.y + a.height * 0.4] as const;
      const to = [b.x + 60, b.y + b.height - 20] as const;
      await page.mouse.move(...from);
      await page.mouse.move(...to, { steps: 30 });
      await expect(details.getByText(says)).toBeVisible();
    }

    // The eye: the arrow keys take it from [-26, 22] to [12, 0], near where it looks right.
    await press(eye.name);
    expect(await height()).toBe(before);
    const triangle = details.getByRole('button', { name: eye.triangle });
    await triangle.focus();
    for (let i = 0; i < 11; i += 1) await triangle.press('ArrowUp');
    for (let i = 0; i < 19; i += 1) await triangle.press('ArrowRight');
    await press(eye.done);
    await expect(details.getByText(eye.right)).toBeVisible();
    expect(await height()).toBe(before);
    await press(eye.again);
    await press(eye.done);
    await expect(details.getByText(/^\d+ px off$/)).toBeVisible();
  });

  test('a finger can drag the triangle all the way', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Needs a touch screen.');
    const { eye } = demos.belief;
    await page.setViewportSize(TABLET);
    await page.goto('/');
    const details = page.getByRole('group', { name: demos.belief.label });
    await details.getByRole('button', { name: eye.name }).click();
    const triangle = details.getByRole('button', { name: eye.triangle });
    await triangle.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const a = (await triangle.boundingBox())!;
    const c = (await details.locator('svg').first().boundingBox())!;
    const from = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
    const to = { x: c.x + c.width * 0.56, y: c.y + c.height / 2 };
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', part?: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          part === undefined
            ? []
            : [{ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }],
      });
    await touch('touchStart', 0);
    for (let i = 1; i <= 12; i += 1) await touch('touchMove', i / 12);
    await touch('touchEnd');
    await details.getByRole('button', { name: eye.done }).click();
    await expect(details.getByText(eye.right)).toBeVisible();
  });

  test('the way to the menu shows itself without a mouse', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'With a mouse it waits for one.');
    const { menu } = demos.belief;
    await page.setViewportSize(TABLET);
    await page.goto('/');
    const details = page.getByRole('group', { name: demos.belief.label });
    await details.getByRole('button', { name: menu.name }).click();
    // It only moves while it is on the screen.
    await details.getByRole('img').scrollIntoViewIfNeeded();
    await expect(details.getByText(menu.wrong)).toBeVisible();
    await details.getByRole('button', { name: menu.mine }).click();
    await expect(details.getByText(menu.stayed)).toBeVisible();
  });

  test('a long song title is never cut off', async ({ page }) => {
    const title = 'A Very Long Name for a Song That Goes On (From "A Film With a Long Name Too")';
    await page.route('**/api/track', (route) =>
      route.fulfill({
        json: { track: { title, artist: 'Someone, Someone Else', nowPlaying: true } },
      }),
    );
    await page.goto('/life');
    const music = page.locator('#music');
    await expect(music.getByText('(From "A Film With a Long Name Too")')).toBeVisible();
    const cut = await music.locator('[aria-live] p').evaluateAll((all) =>
      all.some((line) => {
        const { overflow, webkitLineClamp } = getComputedStyle(line);
        return overflow !== 'visible' || webkitLineClamp !== 'none';
      }),
    );
    expect(cut).toBe(false);
  });

  test('a sleeve goes on the turntable, and the record stops and starts', async ({ page }) => {
    await page.goto('/life');
    const music = page.locator('#music');
    const sleeves = music.getByRole('list').getByRole('button');
    await sleeves.last().click();
    await expect(sleeves.last()).toHaveAttribute('aria-pressed', 'true');
    await expect(sleeves.first()).toHaveAttribute('aria-pressed', 'false');
    await music.getByRole('button', { name: 'Stop the record' }).click();
    await expect(music.getByRole('button', { name: 'Start the record' })).toBeVisible();
  });
});

test.describe('the initials in the header', () => {
  /** How tall the letters are, and whether they can be seen. */
  const marks = (page: Page) =>
    page.locator('header [data-mark]').evaluateAll((all) =>
      all.map((mark) => {
        const box = mark.getBoundingClientRect();
        return { seen: getComputedStyle(mark).visibility === 'visible', height: box.height };
      }),
    );
  /** The same, on every frame from the start of the next page on. */
  const watch = (page: Page) =>
    page.evaluate(() => {
      const seen: string[] = [];
      const look = () => {
        for (const mark of document.querySelectorAll('header [data-mark]')) {
          const { height } = mark.getBoundingClientRect();
          const visible = getComputedStyle(mark).visibility === 'visible';
          seen.push(`${location.pathname}|${visible}|${Math.round(height)}`);
        }
        requestAnimationFrame(look);
      };
      look();
      (window as unknown as { seen: string[] }).seen = seen;
    });
  const watched = async (page: Page, path: string) => {
    const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
    return [...new Set(seen.filter((line) => line.startsWith(`${path}|`)))];
  };

  test('stay out of it while the name is on show', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await page.locator('header [data-mark]').first().waitFor({ state: 'attached' });
    expect((await marks(page)).map(({ seen }) => seen)).toEqual([false, false, false]);
    await page.getByRole('heading', { level: 2, name: 'Currently' }).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await marks(page)).every(({ seen }) => seen)).toBe(true);
  });

  test('are small and in place on every other page, from the first frame', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/parts-loose/);
    await watch(page);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('link', { name: 'Life', exact: true }).click();
    await expect(page).toHaveURL('/life');
    await page.waitForTimeout(1200);
    const [first] = await marks(page);
    expect(first!.height).toBeLessThan(40);
    expect(await watched(page, '/life')).toEqual([`/life|true|${Math.round(first!.height)}`]);
    await nav.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page).toHaveURL('/');
    // They are the name's own letters again: in no frame small and in the header.
    await expect(page.locator('html')).toHaveClass(/parts-loose/);
    await page.waitForTimeout(400);
    const small = (await watched(page, '/')).filter((line) => {
      const [, visible, height] = line.split('|');
      return visible === 'true' && Number(height) < 40;
    });
    expect(small).toEqual([]);
    await page
      .getByRole('link', { name: /^Mockr/ })
      .first()
      .click();
    await expect(page).toHaveURL('/projects/mockr');
    await expect
      .poll(async () => (await marks(page)).every(({ seen, height }) => seen && height < 40))
      .toBe(true);
  });
});

/** The three letters of the name that go up into the header. */
const initials = (page: Page) =>
  page.locator('[data-initial]').evaluateAll((all) =>
    all.map((letter) => {
      const { left, top, height } = letter.getBoundingClientRect();
      return [left, top, height].map((value) => Math.round(value * 10) / 10);
    }),
  );

test('the letters of the name stay put until the page moves, and come back whole', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForTimeout(1300);
  const before = await initials(page);
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  await page.waitForTimeout(600);
  expect(await initials(page)).toEqual(before);

  // Away to a project from the middle of the page, back, and up again.
  await bringTo(page, 'a[href="/projects/trackr"]');
  await page.locator('a[href="/projects/trackr"]').first().click();
  await expect(page).toHaveURL('/projects/trackr');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).toHaveClass(/parts-loose/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => initials(page)).toEqual(before);
});

test('the initials in the header lead to the top of Work', async ({ page }) => {
  const home = page.locator('header').getByRole('link', { name: /^ABC/ });
  await page.goto('/projects/ledge');
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await home.click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await bringTo(page, '#work-currently');
  await expect(page.locator('header .here')).toHaveCount(3);
  await home.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('on Life they lead to the top of Life', async ({ page }) => {
  const home = page.locator('header').getByRole('link', { name: /^ABC/ });
  await page.goto(`/life/${firstTrip!.slug}`);
  await home.click();
  await expect(page).toHaveURL('/life');
  await bringTo(page, '#music');
  await home.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).toHaveURL('/life');
});

test('a photo flies from the title of Life into its trip', async ({ page }) => {
  const id = `trip-${firstTrip!.slug}`;
  await page.goto('/life');
  await expect(page.locator(`[data-slot="${id}"] .afloat`)).toBeVisible();
  await bringTo(page, `[data-slot="${id}"]`);
  await expect.poll(() => landed(page, id)).toBe(true);
});

test('with reduced motion nothing leaves its place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForTimeout(2200);
  await expect(page.locator('html')).not.toHaveClass(/parts-loose/);
  await expect(page.locator('.afloat')).toHaveCount(0);
});
