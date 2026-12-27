import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// Every KS3 page, not a sample: no sideways scroll on a phone, and in every picture no label runs into another, none is cut off by the
// picture's edge, and on a 320px phone none reads under 12px. (A label crossed by a drawn line is not looked for: that is judged by eye.) The list comes from the source folders, so a new unit is checked at once.
const units = readdirSync(path.join(__dirname, '..', 'src', 'book', 'ks3', 'units'));
const extras = ['', 'glossary.html', 'tools.html', 'parents.html', 'teachers.html', 'scheme.html', 'audio-review.html', 'key/y7.html', 'key/y8.html', 'key/y9.html'];
const pages = [...extras, ...units.map((unit) => `${unit}.html`)].map((file) => `/courses/ks3/${file}`);

async function openEverything(page: Page) {
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
    // A worked solution is hidden until a question is answered, but its picture must fit just the same.
    document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => { if (part.querySelector('svg')) part.hidden = false; });
  });
  // The course script sizes picture text in the two frames after anything opens.
  await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 500); }));
}

// A label is measured as the letters themselves, not the line box round them: the box has empty space above and below the letters,
// so two lines of one caption touch by a pixel or two while reading perfectly. It is measured as the four corners it is drawn at,
// so a number set at an angle (the protractor's scale) is not judged by the much larger upright rectangle round it.
async function labelProblems(page: Page, leastPx: number) {
  return page.locator('main svg').evaluateAll((pictures, least) => {
    type Point = { x: number; y: number };
    const found: string[] = [];
    const axes = (quad: Point[]) => [[quad[0], quad[1]], [quad[1], quad[2]]].map(([from, to]) => {
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    });
    const span = (quad: Point[], axis: Point) => {
      const along = quad.map((corner) => corner.x * axis.x + corner.y * axis.y);
      return [Math.min(...along), Math.max(...along)];
    };
    // Two rectangles overlap unless some side's direction separates them.
    const overlap = (a: Point[], b: Point[]) => [...axes(a), ...axes(b)].every((axis) => {
      const [aLow, aHigh] = span(a, axis);
      const [bLow, bHigh] = span(b, axis);
      return Math.min(aHigh, bHigh) - Math.max(aLow, bLow) > 0.5;
    });
    pictures.forEach((picture, index) => {
      const frame = picture.getBoundingClientRect();
      if (frame.width === 0) return;
      const name = (picture.getAttribute('aria-labelledby') ?? `picture ${index}`).split(' ')[0];
      const labels = [...picture.querySelectorAll('text')].flatMap((label) => {
        const matrix = label.getScreenCTM();
        if (!matrix || !label.textContent?.trim() || label.getClientRects().length === 0 || getComputedStyle(label).visibility === 'hidden') return [];
        const box = label.getBBox();
        // a wrapped label has several lines: the space to take off is one line's, not the whole block's
        const lineCount = Math.max(1, label.querySelectorAll('tspan[x]').length);
        const inset = 0.17 * (box.height / lineCount);
        const corners = (top: number, bottom: number) => [[box.x, top], [box.x + box.width, top], [box.x + box.width, bottom], [box.x, bottom]]
          .map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
        const sizes = [label, ...label.querySelectorAll('tspan[class]')].map((part) => parseFloat(getComputedStyle(part).fontSize) * Math.hypot(matrix.a, matrix.b));
        // for the edge of the picture the foot of the box counts, because the tails of g, y and p are in it
        return [{ text: label.textContent.trim().slice(0, 30), quad: corners(box.y + inset, box.y + box.height - inset), edge: corners(box.y + inset, box.y + box.height), px: Math.min(...sizes) }];
      });
      labels.forEach((label, position) => {
        if (label.edge.some((corner) => corner.x < frame.left - 0.75 || corner.x > frame.right + 0.75 || corner.y < frame.top - 0.75 || corner.y > frame.bottom + 0.75)) found.push(`${name} "${label.text}" is cut off`);
        if (least && label.px < least - 0.05) found.push(`${name} "${label.text}" is ${label.px.toFixed(1)}px`);
        for (const other of labels.slice(position + 1)) if (overlap(label.quad, other.quad)) found.push(`${name} "${label.text}" overlaps "${other.text}"`);
      });
    });
    return found;
  }, leastPx);
}

for (const url of pages) {
  test(`${url} fits a phone and its picture labels are clear and readable`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await openEverything(page);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (scrollWidth > width) problems.push(`${width}px: the page is ${scrollWidth}px wide`);
      problems.push(...(await labelProblems(page, width === 320 ? 12 : 0)).map((problem) => `${width}px: ${problem}`));
    }
    // back to a phone on the same page, as a turned tablet or a narrowed window does: the sizing has to run again
    await page.setViewportSize({ width: 320, height: 900 });
    await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 500); }));
    problems.push(...(await labelProblems(page, 12)).map((problem) => `320px again: ${problem}`));
    expect(problems).toEqual([]);
  });
}
