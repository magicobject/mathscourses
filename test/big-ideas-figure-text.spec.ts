import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { BIG_IDEAS_DATA, BIG_IDEAS_HUB_PATH, BIG_IDEAS_TRAIL_DATA } from './support/big-ideas-pages';

// Picture text a reader can read on a small phone, in every Big Ideas picture they can see, before and after they use
// the interactive pieces. What is seen is the font size in the picture's own units times the scale the picture is drawn
// at, so a picture inside a card, which is narrower, shrinks without anyone noticing on a laptop.
const MIN_RENDERED_LABEL_PX = 12;
const PHONE_WIDTH_PX = 320;

const PAGE_PATHS = [...new Set([BIG_IDEAS_HUB_PATH, ...BIG_IDEAS_TRAIL_DATA.map((trail) => trail.path), ...BIG_IDEAS_DATA.map((bigIdeasPage) => bigIdeasPage.path)])];

/** Every label that is under the smallest size, cut off by its picture, or in a picture wider than the phone. */
async function unreadableLabels(page: Page): Promise<string[]> {
  return page.evaluate(({ minPx, phoneWidthPx }) => Array.from(document.querySelectorAll<SVGSVGElement>('main svg, section svg')).flatMap((svg) => {
    const frame = svg.getBoundingClientRect();
    if (!frame.width || !svg.checkVisibility({ visibilityProperty: true })) return [];
    const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label') ?? svg.getAttribute('class') ?? 'picture';
    const offPage = frame.left < -0.5 || frame.right > phoneWidthPx + 0.5 ? [`${name}: the picture runs off the screen`] : [];
    return offPage.concat(Array.from(svg.querySelectorAll('text')).flatMap((label) => {
      const words = label.textContent?.trim();
      const matrix = label.getScreenCTM();
      if (!words || !matrix || !label.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return [];
      const problems: string[] = [];
      const renderedPx = parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.a, matrix.b);
      if (renderedPx < minPx - 0.01) problems.push(`${name}: "${words}" is ${renderedPx.toFixed(1)}px`);
      const box = label.getBoundingClientRect();
      if (box.left < frame.left - 0.5 || box.right > frame.right + 0.5 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) problems.push(`${name}: "${words}" is cut off`);
      return problems;
    }));
  }), { minPx: MIN_RENDERED_LABEL_PX, phoneWidthPx: PHONE_WIDTH_PX });
}

/** Uses every interactive piece as a reader would: sliders to the far end, boxes ticked, every button pressed. */
async function useInteractivePieces(page: Page): Promise<void> {
  for (const slider of await page.locator('.bi-box input[type="range"]').all()) {
    await slider.fill((await slider.getAttribute('max')) ?? '0');
  }
  for (const box of await page.locator('.bi-box input[type="checkbox"]').all()) await box.check();
  for (const button of await page.locator('.bi-box button').all()) await button.click();
}

test.describe(`Big Ideas picture text is at least ${MIN_RENDERED_LABEL_PX}px on a ${PHONE_WIDTH_PX}px phone`, () => {
  test.use({ viewport: { width: PHONE_WIDTH_PX, height: 800 }, reducedMotion: 'reduce' });

  for (const path of PAGE_PATHS) {
    test(`${path}: every picture label can be read`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      expect(await unreadableLabels(page), 'as the page loads').toEqual([]);
      const interactivePieces = await page.locator('[data-bi]:not([data-bi="finder"])').count();
      if (interactivePieces) await expect(page.locator('.bi-box input, .bi-box button').first(), 'the interactive pieces loaded').toBeVisible();
      await useInteractivePieces(page);
      expect(await unreadableLabels(page), 'after the interactive pieces are used').toEqual([]);
    });
  }
});
