import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

interface FirstFinisherProbe {
  confirmingAt: number | null;
  resultAt: number | null;
  finishedCount: number | null;
  transforms: Array<string | null> | null;
}

declare global {
  interface Window {
    __firstFinisherObserver?: MutationObserver;
    __firstFinisherProbe?: FirstFinisherProbe;
  }
}

const assertNoSeriousAxeFindings = async (page: Page) => {
  const result = await new AxeBuilder({ page }).analyze();
  const serious = result.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(serious, serious.map((v) => `${v.id}: ${v.help}`).join('\n')).toEqual(
    [],
  );
};

const advanceToRace = async (page: Page) => {
  await page.getByRole('button', { name: /Show the racecard/i }).click();
  await expect(page.locator('.show-screen')).toHaveAttribute(
    'aria-label',
    'RACECARD screen',
  );
  await page.getByRole('button', { name: /To the gate/i }).click();
  await expect(page.locator('.show-screen')).toHaveCount(0);
};

const setSprintRace = async (page: Page) => {
  await page.getByRole('button', { name: /Admin/i }).click();
  const controls = page.getByRole('region', {
    name: 'Admin',
    includeHidden: true,
  });
  await expect(controls).toBeVisible();
  await controls.getByLabel(/Lap length|Race length/).selectOption('7000');
  { const laps = controls.getByLabel('Laps'); if (await laps.count()) await laps.selectOption('1'); }
  await controls.getByRole('button', { name: /Hide/i }).click();
  await expect(controls).toHaveAttribute('aria-hidden', 'true');
};

/* The night's default race view is the side-on straight; the oval remains an option. */
const useOval = async (page: Page) => {
  await page.evaluate(() => {
    const key = 'ndcc-snailrace-v3';
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    saved.trackShape = 'circuit';
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.locator('[data-hydrated="true"]')).toBeVisible();
};

const armFirstFinisherProbe = async (page: Page) => {
  await page.evaluate(() => {
    window.__firstFinisherObserver?.disconnect();

    const probe: FirstFinisherProbe = {
      confirmingAt: null,
      resultAt: null,
      finishedCount: null,
      transforms: null,
    };
    window.__firstFinisherProbe = probe;

    const capture = () => {
      const broadcast = document.querySelector<HTMLElement>('.race-broadcast');
      if (
        probe.confirmingAt === null &&
        broadcast?.dataset.racePhase === 'confirming'
      ) {
        probe.confirmingAt = performance.now();
        probe.finishedCount = document.querySelectorAll(
          '.tv-runner.finished',
        ).length;
        probe.transforms = Array.from(
          document.querySelectorAll('.tv-runner'),
          (runner) => runner.getAttribute('transform'),
        );
      }

      if (probe.confirmingAt !== null && probe.resultAt === null) {
        const result = Array.from(
          document.querySelectorAll<HTMLElement>('[role="dialog"]'),
        ).find(
          (dialog) =>
            /Race 1 winner/i.test(dialog.textContent ?? '') &&
            dialog.getClientRects().length > 0,
        );
        if (result) probe.resultAt = performance.now();
      }
    };

    const observer = new MutationObserver(capture);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: [
        'aria-hidden',
        'class',
        'data-race-phase',
        'open',
        'role',
      ],
      childList: true,
      subtree: true,
    });
    window.__firstFinisherObserver = observer;
    capture();
  });
};

const readFirstFinisherProbe = (page: Page) =>
  page.evaluate(() => window.__firstFinisherProbe ?? null);

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('[data-hydrated="true"]')).toBeVisible();
});

test('show flow isolates the hidden stage and remains accessible', async ({
  page,
}) => {
  const welcome = page.getByRole('region', { name: 'WELCOME screen' });
  await expect(welcome).toBeVisible();
  const brand = welcome.locator('.ss-brand').first();
  const crest = brand.locator('.ss-crest');
  await expect(brand).toContainText(/Newcomb.*District/i);
  await expect(crest).toBeVisible();
  await expect(crest).toHaveAttribute('alt', '');
  await expect(crest).toHaveAttribute(
    'src',
    /\/club\/brand\/20260403-NDCC-Logo-Bg-Removed-Rev00\.png$/,
  );
  await expect
    .poll(() => crest.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.locator('.stage-shell')).toHaveAttribute('inert', '');
  await expect(page.locator('.stage-shell')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
  await assertNoSeriousAxeFindings(page);

  await page.getByRole('button', { name: /Show the racecard/i }).click();
  const racecard = page.getByRole('region', { name: 'RACECARD screen' });
  await expect(racecard).toBeVisible();
  /* Ten numbered snails, unsold ones offered for sale, the race's track,
     length and surprise level, no market and no chips. A league race carries no label. */
  await expect(racecard).toContainText('Race 1 of 10');
  await expect(racecard).toContainText(/Snails 1 to 10/);
  await expect(racecard.getByRole('list', { name: 'Race 1 field, 10 runners' }).locator('li')).toHaveCount(10);
  await expect(racecard).toContainText('For sale');
  await expect(racecard.getByRole('list', { name: 'Race details' })).toContainText('Side-on straight');
  await expect(racecard.getByRole('list', { name: 'Race details' })).toContainText('Standard surprises');
  await expect(racecard).not.toContainText(/Heat|Unsold/);
  await expect(racecard).not.toContainText(/fun chip|market|odds/i);
  await assertNoSeriousAxeFindings(page);
  await expect(page.getByRole('button', { name: /market/i })).toHaveCount(0);
});

test('race uses production art and commentary avoids monetary language', async ({
  page,
}, testInfo) => {
  await advanceToRace(page);
  await expect(page.locator('.stage-shell')).not.toHaveAttribute('inert', '');
  await page.getByRole('button', { name: /Start race/i }).click();

  await expect(page.locator('.tv-art-background')).toBeVisible();
  await expect(page.locator('.tv-snail-sprite')).toHaveCount(10);
  await expect(page.locator('.race-broadcast')).toHaveAttribute('data-renderer', 'sidescroller');
  await expect(
    page.getByRole('img', { name: /Straight track: 10 snails racing side on/i }),
  ).toBeVisible();
  await expect(page.getByRole('progressbar', { name: /Leader's progress/ })).toBeVisible();
  /* The furniture the room asked to lose is gone. */
  await expect(page.locator('.tv-ticker')).toHaveCount(0);
  await expect(page.locator('.tv-bug')).toHaveCount(0);
  await expect(page.locator('.tv-split')).toHaveCount(0);
  const hud = page.locator('.race-hud');
  await expect(hud).toHaveAttribute('aria-label', 'Race 1 status');
  await expect(hud.locator('.tv-clock')).toHaveAttribute('role', 'timer');
  await expect(hud.locator('.tv-clock')).toBeVisible();
  const commentary = page.locator('.tv-strap-line');
  await expect(commentary).toHaveAttribute('role', 'status');
  await expect(commentary).toHaveAttribute('aria-live', 'polite');
  await expect(commentary).toHaveAttribute('aria-atomic', 'true');
  await expect(commentary).toContainText(/away|conditions|leads|from/i, {
    timeout: 10_000,
  });
  await expect(commentary).not.toContainText(
    /\b(money|cash|ticket|wager|punter)\b/i,
  );
  await assertNoSeriousAxeFindings(page);
  await page.screenshot({
    path: testInfo.outputPath('race-projector.png'),
    fullPage: true,
  });
});

test('the side-on race follows the lead pack and the full field view keeps every snail on screen', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'projector', 'Ultra-wide projector regression');
  await page.setViewportSize({ width: 2048, height: 593 });
  await setSprintRace(page);
  await advanceToRace(page);
  await page.getByRole('button', { name: /Start race/i }).click();
  await expect(page.locator('.tv.racing')).toBeVisible({ timeout: 6_000 });
  await expect(page.locator('.tv-snail-sprite')).toHaveCount(10);
  await expect(page.locator('.race-broadcast')).toHaveAttribute('data-camera', 'trackside');
  await expect(page.locator('.side-order li[data-rank="1"]')).toBeVisible({ timeout: 8_000 });
  /* The progress bar fills as the leader goes. */
  await expect
    .poll(() => page.locator('.side-progress-fill').evaluate((el) => Number(/scaleX\(([\d.]+)\)/.exec((el as HTMLElement).style.transform)?.[1] ?? 0)))
    .toBeGreaterThan(0.1);

  await page.getByRole('button', { name: 'Full field', exact: true }).click();
  await expect(page.locator('.race-broadcast')).toHaveAttribute('data-camera', 'course');
  await expect
    .poll(async () => {
      const scene = await page.locator('.course-scene').boundingBox();
      const sprites = await page.locator('.tv-runner').all();
      if (!scene || !sprites.length) return false;
      const boxes = await Promise.all(sprites.map((sprite) => sprite.boundingBox()));
      return boxes.every(
        (box) => box !== null && box.x >= scene.x - 1 && box.x + box.width <= scene.x + scene.width + 1,
      );
    })
    .toBe(true);
  await page.screenshot({ path: testInfo.outputPath('side-on-ultrawide.png'), fullPage: true });
});

test('surprises announce warning, reveal and effect with a visible prop or symbol', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await setSprintRace(page);
  await page.getByRole('button', { name: /Admin/i }).click();
  const controls = page.getByRole('region', {
    name: 'Admin',
    includeHidden: true,
  });
  await controls.getByLabel('Surprise director').selectOption('chaos');
  await controls.getByRole('button', { name: /Hide/i }).click();
  await advanceToRace(page);
  await page.getByRole('button', { name: /Start race/i }).click();

  /* The side-on course names a twist in one place: the title card over the
     course, which is also the live region a screen reader hears. */
  const signal = page.locator('.side-splash');
  await expect(signal).toBeVisible({ timeout: 15_000 });
  /* A surprise is on air for under two seconds on a sprint, so everything
     about it is read in one snapshot at the instant it is visible rather
     than through a chain of round trips that can outlive it. */
  const snapshot = await page.evaluate(() => {
    const card = document.querySelector('.side-splash') as HTMLElement | null;
    const scene = document.querySelector('.course-scene') as HTMLElement | null;
    const prop = document.querySelector('.side-prop .course-prop-symbol') as Element | null;
    const rect = (el: Element | null) => (el ? el.getBoundingClientRect().toJSON() as DOMRect : null);
    return {
      label: card?.querySelector('.side-splash-title')?.textContent ?? '',
      kicker: card?.querySelector('.side-splash-kicker')?.textContent ?? '',
      ariaLive: card?.getAttribute('aria-live'),
      role: card?.getAttribute('role'),
      card: rect(card),
      scene: rect(scene),
      prop: rect(prop),
    };
  });
  expect(snapshot.label).not.toMatch(/Something is developing|approaching the course/i);
  expect(snapshot.kicker).toMatch(/^(INCOMING|TWIST|BOOST|OUT)$/);
  expect(snapshot.role).toBe('status');
  expect(snapshot.ariaLive).toBe('assertive');
  expect(snapshot.scene).not.toBeNull();
  expect(snapshot.card).not.toBeNull();
  expect(snapshot.prop, 'a prop is drawn on the course').not.toBeNull();
  expect(snapshot.prop!.width).toBeGreaterThan(0);
  /* The card sits in the top band of the course, clear of the lanes. The
     snapshot can land mid-slam, when the card is briefly scaled up. */
  expect(snapshot.card!.y).toBeGreaterThanOrEqual(snapshot.scene!.y - 100);
  expect(snapshot.card!.y + snapshot.card!.height).toBeLessThanOrEqual(snapshot.scene!.y + snapshot.scene!.height * 0.4);
});

test('first finisher holds the line while the field runs in, then opens one result', async ({
  page,
}) => {
  test.setTimeout(45_000);
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await setSprintRace(page);
  await advanceToRace(page);
  await armFirstFinisherProbe(page);
  await page.getByRole('button', { name: /Start race/i }).click();
  await expect(page.locator('.tv.racing')).toBeVisible({ timeout: 6_000 });

  await expect
    .poll(
      async () => (await readFirstFinisherProbe(page))?.confirmingAt ?? null,
      { timeout: 15_000 },
    )
    .not.toBeNull();
  const lineSnapshot = await readFirstFinisherProbe(page);
  expect(lineSnapshot?.finishedCount).toBe(1);
  expect(lineSnapshot?.transforms).toHaveLength(10);

  const field = page.locator('.tv-runner');
  await expect(field).toHaveCount(10);
  /* During the finish hold the rest of the field runs in behind the winner
     in its official order, so more runners may cross after the first, but
     the line moment above had exactly one finisher. */
  await page.waitForTimeout(200);
  expect(await page.locator('.tv-runner.finished').count()).toBeGreaterThanOrEqual(1);

  await expect
    .poll(async () => (await readFirstFinisherProbe(page))?.resultAt ?? null, {
      timeout: 5_000,
    })
    .not.toBeNull();
  const resultSnapshot = await readFirstFinisherProbe(page);
  expect(resultSnapshot?.resultAt).not.toBeNull();
  expect(resultSnapshot?.confirmingAt).not.toBeNull();
  /* The finish moment holds the line for about 2.5 s before the result. */
  expect(
    resultSnapshot!.resultAt! - resultSnapshot!.confirmingAt!,
  ).toBeGreaterThanOrEqual(2_000);
  expect(
    resultSnapshot!.resultAt! - resultSnapshot!.confirmingAt!,
  ).toBeLessThanOrEqual(3_600);

  const winner = page.getByRole('dialog').filter({ hasText: /Race 1 winner/i });
  await expect(winner).toBeVisible();
  await expect(winner).toHaveCount(1);
  /* The result card names the snail number and points at the next ten. */
  await expect(winner).toContainText(/Snail \d+/);
  await expect(winner).toContainText(/Race 2 is next: snails 11 to 20\./);
  await expect(winner).not.toContainText(/fun chip|scan the code/i);
  await expect(winner).not.toContainText(
    /\b(bet|bets|betting|wager|stake|money|cash|ticket)\b/i,
  );
  await expect(
    page.locator('.race-broadcast [aria-label="Race 1 status"]'),
  ).toHaveCount(1);
  await expect(page.locator('.tv-clock')).not.toHaveText('0:00.0');

  const recordedOnce = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('ndcc-snailrace-v3');
      if (!raw) return { results: 0, finishEvents: 0 };
      const saved = JSON.parse(raw) as {
        history: { raceNo: number; void?: boolean }[];
        audit: { kind: string; raceNo: number }[];
      };
      return {
        results: saved.history.filter(
          (entry) => entry.raceNo === 1 && !entry.void,
        ).length,
        finishEvents: saved.audit.filter(
          (entry) => entry.kind === 'race_finished' && entry.raceNo === 1,
        ).length,
      };
    });
  await expect.poll(recordedOnce).toEqual({ results: 1, finishEvents: 1 });
  await page.waitForTimeout(200);
  expect(await recordedOnce()).toEqual({ results: 1, finishEvents: 1 });

  /* The generated winner fanfare tears itself down after four bars. Keep the
     page alive long enough to cover that asynchronous lifecycle boundary. */
  await page.waitForTimeout(8_500);
  expect(pageErrors, pageErrors.join('\n')).toEqual([]);
});

test('200 percent zoom does not create horizontal page overflow', async ({
  page,
}) => {
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2';
  });
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      ),
    )
    .toBe(true);
  await page.keyboard.press('Space');
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      ),
    )
    .toBe(true);
});

test('reduced motion disables decorative race and surprise animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await setSprintRace(page);
  await advanceToRace(page);
  await page.getByRole('button', { name: /Start race/i }).click();
  const countdown = page.locator('.side-countdown-digit');
  await expect(countdown).toBeVisible();
  await expect(countdown).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.tv.racing')).toBeVisible({ timeout: 6_000 });
  await expect(page.locator('.race-broadcast')).toHaveAttribute(
    'data-reduced-motion',
    'true',
  );
  const sprite = page.locator('.tv-snail-sprite').first();
  await expect(sprite).toBeVisible();
  await expect(sprite).toHaveCSS('animation-name', 'none');
});

test('phone route has a useful, non-overflowing fallback without a live room', async ({
  page,
}) => {
  await page.goto('/play/');
  await expect(
    page.getByRole('heading', { name: /Join the races|Phone Play/i }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      ),
    )
    .toBe(true);
  await assertNoSeriousAxeFindings(page);
});

test('camera changes preserve painted lanes without restarting the race', async ({
  page,
}, testInfo) => {
  await useOval(page);
  await advanceToRace(page);
  await page.getByRole('button', { name: /Start race/i }).click();
  await expect(page.locator('.race-broadcast')).toHaveAttribute('data-race-phase', 'running', { timeout: 6000 });
  const clock = page.locator('.tv-clock');
  await expect(clock).not.toHaveText('0:00.0');
  await page
    .getByRole('button', { name: 'Full field', exact: true })
    .click();
  await expect(page.locator('.race-broadcast')).toHaveAttribute(
    'data-camera',
    'course',
  );
  await expect(page.locator('.course-world')).toBeVisible();
  await expect(page.locator('.course-runner-number')).toHaveCount(10);
  await expect(page.locator('.course-lane')).toHaveCount(10);
  await expect(page.locator('.race-broadcast')).toHaveAttribute(
    'data-race-phase',
    'running',
  );
  await page.screenshot({ path: testInfo.outputPath('full-course.png') });
  await page.getByRole('button', { name: 'Telecast', exact: true }).click();
  await expect(page.locator('.race-broadcast')).toHaveAttribute(
    'data-camera',
    'trackside',
  );
  await expect(page.locator('.course-world')).toBeVisible();
  await expect(page.locator('.tv-snail-sprite')).toHaveCount(10);
  await expect(clock).not.toHaveText('0:00.0');
});

test('natural commentary preview loads a bundled audio clip', async ({
  page,
}) => {
  await page.getByRole('button', { name: /Admin/i }).click();
  const controls = page.getByRole('region', {
    name: 'Admin',
    includeHidden: true,
  });
  await controls.getByLabel('Commentary voice').selectOption('recorded');
  /* Any of the three takes of the ready cue may be chosen. */
  const response = page.waitForResponse((response) =>
    /\/audio\/commentary\/ready(-\d)?\.mp3$/.test(response.url()),
  );
  await controls
    .getByRole('button', { name: 'Preview commentator', exact: true })
    .click();
  expect((await response).ok()).toBe(true);
  await expect(controls.getByRole('button', { name: 'Commentary', exact: true })).toBeEnabled();
});

for (const [raceNumber, courseId] of [
  'boundary-oval',
  'pavilion-chicane',
  'floodlight-eight',
  'practice-nets',
].entries()) {
  test(`${courseId} paints runner feet on their visible lanes`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile' && courseId !== 'floodlight-eight',
      'All circuits use one geometry renderer; retain the crossover as the phone visual case.',
    );
    await setSprintRace(page);
    await expect
      .poll(() =>
        page.evaluate(() => localStorage.getItem('ndcc-snailrace-v3')),
      )
      .not.toBeNull();
    await page.evaluate((number) => {
      const key = 'ndcc-snailrace-v3';
      const saved = JSON.parse(localStorage.getItem(key)!);
      saved.raceNumber = number;
      saved.trackShape = 'circuit';
      localStorage.setItem(key, JSON.stringify(saved));
    }, raceNumber);
    await page.reload();
    await advanceToRace(page);
    await page.getByRole('button', { name: /Start race/i }).click();
    await expect(page.locator('.race-broadcast')).toHaveAttribute('data-race-phase', 'running', { timeout: 6000 });
    await page
      .getByRole('button', { name: 'Full field', exact: true })
      .click();
    await expect(page.locator('.race-broadcast')).toHaveAttribute(
      'data-course',
      courseId,
    );
    await expect
      .poll(async () =>
        Number(
          await page
            .locator('.tv-runner')
            .first()
            .getAttribute('data-progress'),
        ),
      )
      .toBeGreaterThan(0.12);
    await expect(page.locator('.course-world')).toBeVisible();
    const errors = await page.locator('.tv-runner').evaluateAll((runners) =>
      runners.map((runner) => {
        const lane = document.querySelector<SVGPathElement>(
          `.course-lane[data-lane="${runner.getAttribute('data-lane')}"]`,
        )!;
        // Where the runner's foot is painted on screen (the centre of its chip),
        // read back in course units: compared against the actual SVG paint,
        // independently of renderer calculations.
        const toCourse = lane.ownerSVGElement!.getScreenCTM()!.inverse();
        const box = runner.getBoundingClientRect();
        const foot = new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(toCourse);
        const length = lane.getTotalLength();
        let nearest = Infinity;
        for (let i = 0; i <= 3000; i++) {
          const point = lane.getPointAtLength((length * i) / 3000);
          nearest = Math.min(
            nearest,
            Math.hypot(point.x - foot.x, point.y - foot.y),
          );
        }
        return nearest;
      }),
    );
    expect(Math.max(...errors)).toBeLessThan(1.5);
    await page.screenshot({ path: testInfo.outputPath(`${courseId}.png`) });
  });
}

test('initial page hydration has no React errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.locator('[data-hydrated="true"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('owners name their snails on the racecard, the running order and the official result', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await setSprintRace(page);
  await page.getByRole('button', { name: /Admin/i }).click();
  const controls = page.getByRole('region', { name: 'Admin', includeHidden: true });
  const card = controls.getByRole('region', { name: 'The card', exact: true });
  await card.getByLabel('Snail 1 name', { exact: true }).fill('Mucus Bolt');
  await card.getByLabel('Snail 1 owner', { exact: true }).fill('Dave');
  /* The paste importer sets a whole race in one go. */
  await card.getByRole('button', { name: 'Paste list' }).click();
  await card.getByRole('textbox', { name: /One snail per line/ }).fill('2, Shelly Winters, Aarav\n3; Gary; Chloe');
  await card.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(card.getByLabel('Snail 3 owner', { exact: true })).toHaveValue('Chloe');
  await controls.getByRole('button', { name: /Hide/i }).click();

  await page.getByRole('button', { name: /Show the racecard/i }).click();
  const racecard = page.getByRole('region', { name: 'RACECARD screen' });
  await expect(racecard).toContainText('Mucus Bolt');
  await expect(racecard).toContainText('Dave');
  await expect(racecard).toContainText('Shelly Winters');
  await expect(racecard).toContainText('Snail 4');
  await page.getByRole('button', { name: /To the gate/i }).click();
  await expect(page.locator('.tv-ticker')).toHaveCount(0);
  await expect(page.locator('.tv-result')).toHaveCount(0);

  await page.getByRole('button', { name: /Start race/i }).click();
  await expect(page.locator('.tv.racing')).toBeVisible({ timeout: 6_000 });
  await expect(page.locator('.side-order li[data-rank="1"]')).toBeVisible({ timeout: 8_000 });

  const winner = page.getByRole('dialog').filter({ hasText: /Race 1 winner/i });
  await expect(winner).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press('Escape');
  const result = page.getByRole('region', { name: 'Race 1 official result' });
  await expect(result).toBeVisible();
  await expect(result).toContainText('OFFICIAL RESULT');
  await expect(result).toContainText('1st');
  await expect(result).not.toContainText(/\b(bet|betting|wager|stake)\b/i);
  /* Names for the race just run are locked in the roster while it stands. */
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('ndcc-snailrace-v3') ?? '{}'));
  expect(stored.history[0].names[0]).toBe('Mucus Bolt');
  expect(stored.history[0].names[3]).toBe('Snail 4');
});

/* ── Projected screens under a light OS colour scheme ──────────────────── */

const relativeLuminance = ([r, g, b]: number[]) => {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const parseColour = (value: string): number[] => {
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (!m) return [0, 0, 0, 1];
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
};
/** Source-over compositing of an rgba colour on an opaque backdrop. */
const composite = (fg: number[], bg: number[]) =>
  [0, 1, 2].map((i) => Math.round(fg[i] * fg[3] + bg[i] * (1 - fg[3])));
const contrast = (a: number[], b: number[]) => {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

test.describe('light colour scheme', () => {
  test.use({ colorScheme: 'light' });

  test('the racecard stays readable on a light-scheme laptop', async ({ page }) => {
    await page.getByRole('button', { name: /Show the racecard/i }).click();
    const board = page.getByRole('region', { name: 'RACECARD screen' })
      .getByRole('list', { name: 'Race 1 field, 10 runners' });
    await expect(board).toBeVisible();
    const colours = await board.evaluate((list) => {
      const name = list.querySelector('.ss-runner-name') as HTMLElement;
      const card = list.querySelector('.ss-runner') as HTMLElement;
      return {
        text: getComputedStyle(name).color,
        board: getComputedStyle(card).backgroundColor,
        panel: getComputedStyle(list).backgroundColor,
        scheme: getComputedStyle(list).colorScheme,
      };
    });
    const panel = composite(parseColour(colours.panel), [7, 17, 30]);
    const surface = composite(parseColour(colours.board), panel);
    const ratio = contrast(parseColour(colours.text), surface);
    expect(colours.scheme).toBe('dark');
    expect(ratio, JSON.stringify(colours)).toBeGreaterThanOrEqual(4.5);
  });
});
