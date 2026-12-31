// Pictures in KS2 worked answers (docs/ks2-authoring.md, "A picture in the worked answer").
import { test, expect } from './support/fixtures';
import { violations } from './support/axe-violations';

const MISSIONS = ['y3-tables-3-4-8', 'y3-mult-2-by-1', 'y3-divide', 'y3-md-problems', 'y4-tables-to-12', 'y4-mental-mult', 'y4-short-mult', 'y4-md-problems'];
const MIN_LABEL_PX = 12;

test('/courses/ks2/y3-tables-3-4-8.html shows the picture with the worked answer, and not before', async ({ page }) => {
  await page.goto('/courses/ks2/y3-tables-3-4-8.html');
  const q = page.locator('.q').first(); // 5 × 7
  const picture = q.getByRole('img', { name: /7 jumps of 5/ });
  await expect(q.locator('.why-fig')).toHaveCount(1);
  await expect(picture).toBeHidden();
  await q.locator('.q-form input.q-input').fill('12');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).not.toBeEmpty();
  await expect(picture).toBeHidden();
  await q.locator('.q-form input.q-input').fill('35');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
  await expect(picture).toBeVisible();
});

for (const id of MISSIONS) {
  const path = `/courses/ks2/${id}.html`;
  test(`${path} answer pictures fit a 320px phone, can be read, and pass axe in light and dark`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expect(page.locator('.q-form').first()).toBeVisible();
      const problems = await page.evaluate((minPx) => {
        document.querySelectorAll('.q .solution').forEach((solution) => solution.classList.add('open'));
        const pictures = [...document.querySelectorAll<SVGSVGElement>('.why-fig svg')];
        if (!pictures.length) return ['no pictures'];
        return pictures.flatMap((svg) => {
          const drawn = svg.getBoundingClientRect();
          const { width, height } = svg.viewBox.baseVal;
          const name = svg.getAttribute('aria-labelledby');
          const isOff = drawn.width === 0 || drawn.left < -0.5 || drawn.right > document.documentElement.clientWidth + 0.5;
          return [...(isOff ? [`${name} is not on the screen`] : []), ...[...svg.querySelectorAll('text')].flatMap((label) => {
            const box = label.getBBox();
            const px = parseFloat(getComputedStyle(label).fontSize) * (drawn.width / width);
            const isCut = box.x < -0.5 || box.x + box.width > width + 0.5 || box.y + box.height > height + 4;
            return [...(px < minPx - 0.01 ? [`"${label.textContent}" is ${px.toFixed(1)}px in ${name}`] : []), ...(isCut ? [`"${label.textContent}" is cut off in ${name}`] : [])];
          })];
        });
      }, MIN_LABEL_PX);
      expect(problems).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await violations(page)).toEqual([]);
    }
  });
}
