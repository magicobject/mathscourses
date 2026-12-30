import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

// The picture inside a reason (docs/ks1-recommendations.md R4), once it is on show on a small phone: seen, above the words,
// inside the screen, and clean for a screen reader. One mission for each kind of picture. That each picture is of its own
// sum is test-unit/ks1-reason-pictures.test.mjs.
const missions = ['y1-bonds-10', 'y1-sub-20', 'y1-fact-families', 'y1-equal-groups', 'y1-quarters', 'y1-tens-ones', 'y1-compare', 'y1-count-100', 'y1-shapes-2d', 'y2-md-problems', 'y2-times-5', 'y2-money', 'y2-time-five-minutes', 'y2-tens-ones'];

for (const scheme of ['light', 'dark'] as const) {
  for (const id of missions) {
    const path = `/courses/ks1/${id}.html`;
    test(`${path}: a right answer shows the reason's picture above its words at 320px (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const nextButton = page.getByRole('button', { name: 'Next', exact: true });
      const question = page.locator('section.ks1-step:not([hidden]) .q:not([hidden])').first();
      while (!await question.count()) await nextButton.click();
      const inStep = await page.locator('section.ks1-step:not([hidden]) .q').count();
      let pictures = 0;
      for (let n = 0; n < inStep; n += 1) {
        if (await question.getAttribute('data-type') === 'mc') {
          const options = question.locator('.mc-option');
          for (let i = 0; i < await options.count() && (await question.locator('.mc-option.is-right').count()) === 0; i += 1) await options.nth(i).click();
        } else {
          await question.getByLabel('Your answer').fill(((await question.getAttribute('data-answers')) ?? '').split(';')[0]);
          await question.getByRole('button', { name: 'Check' }).click();
        }
        const reason = question.locator('.solution');
        await expect(reason).toBeVisible();
        const drawn = reason.locator(':scope > svg');
        for (let i = 0; i < await drawn.count(); i += 1) {
          await expect(drawn.nth(i)).toBeVisible();
          // Both boxes in one go: the page may still be scrolling smoothly after the answer, so two reads do not compare.
          const { box, words } = await drawn.nth(i).evaluate((picture) => ({
            box: picture.getBoundingClientRect().toJSON() as DOMRect,
            words: picture.parentElement!.querySelector('p')!.getBoundingClientRect().toJSON() as DOMRect,
          }));
          expect(box.height).toBeGreaterThan(30);
          expect(box.y + box.height, 'above the words').toBeLessThanOrEqual(words.y + 1);
          expect(box.x + box.width, 'inside the screen').toBeLessThanOrEqual(320);
          pictures += 1;
        }
        expect(await violations(page), `question ${n + 1}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await nextButton.click();
      }
      expect(pictures, 'most questions of the step show a picture').toBeGreaterThanOrEqual(3);
    });
  }
}
