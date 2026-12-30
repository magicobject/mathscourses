// The KS2 picture puzzles in four pilot missions (decision, 30 Dec 2026; docs/ks2-visual-challenges-plan.md).
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';
import type { Page } from '@playwright/test';

const PILOTS = [
  { id: 'y3-tables-3-4-8', build: 10, puzzle: 14, press: 10 },
  { id: 'y4-fractions-add-sub', build: 2, puzzle: 7, press: 9 },
  { id: 'y5-factors-primes', build: 8, puzzle: 7, press: 8 },
  { id: 'y6-ratio', build: 2, puzzle: 48, press: 2 },
] as const;
const addressOf = (id: string) => `/courses/ks2/${id}.html`;
const puzzleAt = (page: Page, n: number) => page.locator(`#pic${n}`);

for (const pilot of PILOTS) {
  test(`${addressOf(pilot.id)} picture puzzles: spot it, build it by keyboard, puzzle it; kept over a reload`, async ({ page }) => {
    await page.goto(addressOf(pilot.id));
    await page.getByRole('link', { name: 'Picture puzzles' }).first().click();
    await expect(page.locator('#picture-puzzles')).toBeInViewport();

    const spot = puzzleAt(page, 1);
    await expect(spot.locator('.mc-option svg')).toHaveCount(3);
    const right = await spot.evaluate((q) => q.querySelector('.options [data-correct] .sr-only, [data-correct] .sr-only')?.textContent ?? '');
    for (const option of await spot.locator('.mc-option').all()) {
      if (/q-correct/.test((await spot.getAttribute('class')) ?? '')) break;
      await option.click();
    }
    await expect(spot).toHaveClass(/q-correct/);
    if (right) await expect(spot.locator('.mc-option.is-right')).toContainText(right);

    const build = puzzleAt(page, 2);
    await expect(build.locator('.ks2-pad-toggle')).toHaveCount(0); // the tool fills the box
    const more = build.locator('.pz-step').last();
    await more.focus();
    for (let i = 0; i < pilot.press; i += 1) await page.keyboard.press('Enter');
    await expect(build.locator('input.q-input')).toHaveValue(String(pilot.build));
    await build.getByRole('button', { name: 'Check' }).click();
    await expect(build).toHaveClass(/q-correct/);
    await expect(more).toBeDisabled();

    const puzzle = puzzleAt(page, 3);
    await puzzle.locator('input.q-input').fill(String(pilot.puzzle));
    await puzzle.getByRole('button', { name: 'Check' }).click();
    await expect(puzzle).toHaveClass(/q-correct/);

    const section = page.locator('section[data-pictures]');
    await expect(section.locator('.set-done')).toContainText('Part finished!');
    await expect(section.locator('.set-done .ks2-sticker')).toHaveCount(0); // extra: no slice of the sticker
    const picture = await build.locator('.pz-build').innerHTML();
    await page.reload();
    await expect(section.locator('.q-correct')).toHaveCount(3);
    expect(await build.locator('.pz-build').innerHTML()).toBe(picture); // the picture shows the right answer
  });

  test(`${addressOf(pilot.id)} picture puzzles fit a 320px phone and pass axe in light and dark`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(addressOf(pilot.id));
      await expect(page.locator('.pz-build')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      for (const button of await page.locator('section[data-pictures] :is(.pz-step, .mc-option, .btn-check)').all()) {
        expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
      expect(await violations(page)).toEqual([]);
    }
  });
}

test('answers saved before the picture puzzles came still tick the same questions, and numbers do not move', async ({ page }) => {
  const id = 'y3-tables-3-4-8';
  await page.goto(addressOf(id));
  const flipQid = await page.locator('section.flip-section .q').first().getAttribute('data-qid');
  expect(flipQid).toMatch(/-\d+$/);
  await page.evaluate((qid) => {
    const saved = JSON.parse(localStorage.getItem('mc-ks2-v1') ?? '{}');
    localStorage.setItem('mc-ks2-v1', JSON.stringify({ ...saved, done: { [qid ?? '']: 1 } }));
  }, flipQid);
  await page.reload();
  const flipQuestion = page.locator(`[data-qid="${flipQid}"]`);
  await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 1 of');
  await expect(flipQuestion.locator('.qnum')).toHaveText(flipQid?.replace(/^.*-/, '') ?? '');
  await expect(puzzleAt(page, 1).locator('.qnum')).toHaveText('A');
});

test('the tiles do not run out at the answer, and "I am ready to try again" gives back an empty picture', async ({ page }) => {
  await page.goto(addressOf('y5-factors-primes'));
  const build = puzzleAt(page, 2);
  const more = build.locator('.pz-step').last();
  for (let i = 0; i < 9; i += 1) await more.click();
  await expect(build.locator('.manip-total')).toHaveText('4 rows of 9 need 36 tiles. You have 32.');
  await build.getByRole('button', { name: 'Check' }).click();
  await expect(build.locator('.q-feedback')).toContainText('4 rows of 9 need 36 tiles');
  await build.locator('.pz-step').first().click();
  await build.getByRole('button', { name: 'Check' }).click();
  await expect(build).toHaveClass(/q-correct/);
  await expect(more).toBeDisabled();
  await build.evaluate((question) => question.dispatchEvent(new CustomEvent('q-reset')));
  await expect(more).toBeEnabled();
  await expect(build.locator('.manip-total')).toHaveText('4 rows of 0. 32 tiles left over.');
});

test('tapping the picture builds it too, typing in the box draws it, and a wrong one gets its own message', async ({ page }) => {
  await page.goto(addressOf('y3-tables-3-4-8'));
  const build = puzzleAt(page, 2);
  const picture = build.locator('.pz-build');
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw new Error('the picture is not drawn');
  await picture.click({ position: { x: box.width * 0.62, y: box.height * 0.15 } }); // the third group
  await expect(build.locator('.manip-total')).toHaveText('3 groups of 3.');
  await build.getByRole('button', { name: 'Check' }).click();
  await expect(build.locator('.q-feedback')).toContainText('3 groups of 3 make 9');
  await build.locator('input.q-input').fill('5');
  await expect(build.locator('.manip-total')).toHaveText('5 groups of 3.');
});
