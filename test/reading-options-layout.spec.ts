// Reading options (and, on topic pages, "On this page" and the fast-route bar) line up with the content under them on
// every kind of book page. A UX review found the button at the far left of the GCSE lesson plans, and the owner found the
// same on KS2 (3 Dec 2026); test/ks2-layout.spec.ts covers the KS2 pages.
import { test, expect } from './support/fixtures';
import { chromeOffsetsFromContent } from './support/layout';

const PAGES = [
  '/courses/gcse/fractions.html',
  '/courses/gcse/',
  '/courses/gcse/key/fractions.html',
  '/courses/gcse/lessons/',
  '/courses/gcse/lessons/bounds-1.html',
  '/courses/a-level/functions.html',
  '/courses/a-level/',
  '/courses/ks3/y7-fdp.html',
  '/courses/ks3/',
  '/courses/ks3/key/y7.html',
];

for (const path of PAGES) {
  test(`${path}: Reading options lines up with the content, at 320px and 1280px`, async ({ page }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const offsets = await chromeOffsetsFromContent(page);
      expect(offsets.map((o) => o.control)).toContain('Reading options');
      for (const { control, pixelsRightOfContent } of offsets) expect(Math.abs(pixelsRightOfContent), `${width}px: ${control} is ${pixelsRightOfContent}px from the content edge`).toBeLessThanOrEqual(1);
    }
  });
}
