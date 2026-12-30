// KS2 feedback (owner, 30 Dec 2026; docs/ks2-visual-challenges-plan.md section 2A): kinder lines for a wrong answer, a clue
// that opens by itself, the end of a part, the sticker that fills in, and the Challenge ribbon.
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import type { Page, Locator } from '@playwright/test';

const MISSION = '/courses/ks2/y3-tables-3-4-8.html';
const typed = (scope: Page | Locator) => scope.locator('.q:not([data-type="mc"]):not([data-order])');

async function answer(q: Locator, value: string) {
  await q.locator('.q-form input.q-input').fill(value);
  await q.getByRole('button', { name: 'Check' }).click();
}
const keyOf = (q: Locator) => q.evaluate((el) => ((el as HTMLElement).dataset.answers ?? '').split(';')[0] ?? '');

/** Every question of a section answered right: typed ones by their key, choices by pressing until one is right. */
async function finish(section: Locator) {
  for (const q of await section.locator('.q').all()) {
    if (/q-correct/.test((await q.getAttribute('class')) ?? '')) continue;
    if (await q.evaluate((el) => (el as HTMLElement).dataset.type === 'mc')) {
      for (const option of await q.locator('.mc-option').all()) {
        await option.click();
        if (/q-correct/.test((await q.getAttribute('class')) ?? '')) break;
      }
    } else await answer(q, await keyOf(q));
    await expect(q).toHaveClass(/q-correct/);
  }
}

test('three wrong answers get three different lines, and a clue opens by itself at the second', async ({ page }) => {
  await page.goto(MISSION);
  const q = typed(page).first();
  const said = q.locator('.q-feedback');
  await answer(q, '99999');
  await expect(said).toHaveText('Not yet. Have another look at the question.');
  await expect(q.locator('.rungs li')).toHaveCount(0);
  await answer(q, '99998');
  await expect(said).toHaveText('Good, you are still trying. Here is a clue.');
  await expect(q.locator('.rungs li')).toHaveCount(1);
  await answer(q, '99997');
  await expect(said).toHaveText('This is a tricky one. The next clue may help.');
  await expect(q.locator('.rungs li')).toHaveCount(1);
  await answer(q, await keyOf(q));
  await expect(q).toHaveClass(/q-correct/);
  await page.reload();
  await expect(q.locator('.q-feedback')).toContainText('You got this one right.');
});

test('the mission’s own message for a slip still comes first', async ({ page }) => {
  await page.goto(MISSION);
  const q = typed(page).first(); // 5 x 7, with a message for 12
  await answer(q, '12');
  await expect(q.locator('.q-feedback')).toContainText('5 + 7 = 12 adds.');
});

test('finishing a part says how it went and colours in one slice of the sticker', async ({ page }) => {
  await page.goto(MISSION);
  const hero = page.locator('.ks2-hero-sticker');
  const slices = await hero.locator('.stk-slice').count();
  expect(slices).toBeGreaterThan(5);
  await expect(hero).toHaveText(`Your sticker: 0 of ${slices} parts coloured in.`);
  const warmUp = page.locator('section.ckw').first();
  await answer(typed(warmUp).first(), '99999');
  await finish(warmUp);
  const ending = warmUp.locator('.set-done');
  await expect(ending).toContainText('Part finished! 1 question took another go, and you got it.');
  await expect(ending.locator('.stk-slice.is-done')).toHaveCount(1);
  await expect(ending.getByRole('link')).toContainText('Next:');
  await expect(hero.locator('.stk-slice.is-done')).toHaveCount(1);
  await expect(page.locator('.ks2-sticker-panel')).toContainText(`1 of ${slices} parts coloured in.`);
  // Back later: the page does not know how each answer went, so it does not claim to.
  await page.reload();
  await expect(warmUp.locator('.set-done')).toContainText('Part finished! All 3 questions are done.');
  await expect(warmUp.locator('.set-done .ks2-sticker')).toHaveCount(1);
});

test('starting the page again never claims a whole part was done on this visit', async ({ page }) => {
  await page.goto(MISSION);
  const warmUp = page.locator('section.ckw').first();
  await finish(warmUp);
  await page.reload();
  page.once('dialog', (dialog) => dialog.accept());
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Start this page again' }).click()]);
  const q = typed(warmUp).first();
  await answer(q, await keyOf(q));
  await expect(warmUp.locator('.set-done')).toContainText('All 3 questions are done.');
});

test('Flip it is a part: finishing it says so and colours in a slice', async ({ page }) => {
  await page.goto(MISSION);
  const flip = page.locator('section.flip-section');
  await finish(flip);
  await expect(flip.locator('.set-done .stk-slice.is-done')).toHaveCount(1);
});

test('the Challenge has its own praise, and answering all of it wins a ribbon that is never needed', async ({ page }) => {
  await page.goto(MISSION);
  const challenge = page.locator('section[data-challenge]');
  const first = typed(challenge).first();
  await answer(first, await keyOf(first));
  await expect(first.locator('.q-feedback')).toContainText(/hard|tough|real thinking/);
  await finish(challenge);
  await expect(challenge.locator('.ks2-earned')).toContainText('Challenge done! You won a ribbon for this sticker.');
  await expect(challenge.locator('.ks2-earned .stk-ribbon')).toHaveCount(1);
  await expect(challenge.locator('.set-done')).toContainText('Part finished!');
  await expect(challenge.locator('.set-done .ks2-sticker')).toHaveCount(0); // no slice, so no sticker beside it
  await expect(page.locator('.ks2-hero-sticker')).toContainText('You have the Challenge ribbon.');
  const saved = await page.evaluate(() => JSON.parse(window.localStorage.getItem('mc-ks2-stickers-v1') ?? '{}'));
  expect(saved).toEqual({ earned: [], ribbons: ['y3-tables-3-4-8'] });
  await page.evaluate(() => window.localStorage.setItem('mc-ks2-stickers-v1', JSON.stringify({ earned: ['y3-tables-3-4-8'], ribbons: ['y3-tables-3-4-8'] })));
  await page.goto('/courses/ks2/');
  await expect(page.locator('#my-stickers').getByRole('img', { name: /and a Challenge ribbon$/ })).toHaveCount(1);
});

test('the sparkle is drawn on a right answer, and not at all under reduced motion', async ({ page }) => {
  // Counted as it is added: it is gone again in under a second.
  const sparkles = async () => {
    await page.goto(MISSION);
    await page.evaluate(() => {
      const counter = window as unknown as { sparkles: number };
      counter.sparkles = 0;
      new MutationObserver((records) => { for (const r of records) for (const n of r.addedNodes) if (n instanceof Element && n.classList.contains('ks2-sparkle')) counter.sparkles += 1; })
        .observe(document.body, { childList: true, subtree: true });
    });
    const q = typed(page).first();
    await answer(q, await keyOf(q));
    await expect(q).toHaveClass(/q-correct/);
    return page.evaluate(() => (window as unknown as { sparkles: number }).sparkles);
  };
  expect(await sparkles()).toBe(1);
  await page.evaluate(() => window.localStorage.clear());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await sparkles()).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the part ending, the filling sticker and the ribbon pass axe at 320px, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(MISSION);
    await finish(page.locator('section.ckw').first());
    await finish(page.locator('section[data-challenge]'));
    await expect(page.locator('.ks2-earned')).toContainText('ribbon');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await violations(page)).toEqual([]);
  });
}
