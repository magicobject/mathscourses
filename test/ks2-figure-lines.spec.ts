import type { Page } from '@playwright/test';
import { expect, test } from './support/fixtures';

// Lines through labels that a child has to read: a clock hand or a scale's pointer through a number, a side or a
// tick mark through a length, a gridline through a bar's count. Each picture here was looked at and found faulty; the
// crossing check is the one test/ks3-layout.spec.ts uses. Grid lines elsewhere pass behind labels on purpose.
const FIGURES: Readonly<Record<string, readonly string[]>> = {
  'y3-clocks': ['ks2cl-'],
  'y4-time': ['ks2tm-'],
  'y3-measure': ['ks2ms-w2-', 'ks2ms-f2-'],
  'y4-shapes': ['ks2sh-q1-', 'ks2sh-t2-'],
  'y6-area-shapes': ['ks2y6ar-s4-'],
  'y4-data': ['ks2da-t2-'],
};
const CLOCK_TERMS = ['analogue-clock', 'hour-hand', 'minute-hand', 'clockwise', 'anticlockwise'];
const NUMBER_LINE_PAGES = ['y3-place-value', 'y4-negative', 'y4-place-value', 'y4-rounding', 'y5-negative'];
const WIDTHS_PX = [320, 390, 1280];
const LEAST_LABEL_PX = 12;

async function crossedLabels(page: Page, pictures: string) {
  return page.locator(pictures).evaluateAll((found) => {
    const crossed: string[] = [];
    (found as unknown as SVGSVGElement[]).forEach((picture, index) => {
      const frame = picture.getBoundingClientRect();
      if (frame.width === 0) return;
      const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0];
      const drawn = (part: Element) => !part.closest('defs, marker, clipPath') && part.getClientRects().length > 0 && getComputedStyle(part).visibility !== 'hidden';
      const shapes = [...picture.querySelectorAll<SVGGeometryElement>('line, path, polyline, polygon, circle, ellipse, rect')].filter(drawn).map((shape) => {
        const style = getComputedStyle(shape);
        const opacity = parseFloat(style.opacity);
        const hasStroke = style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
        const isStroked = hasStroke && parseFloat(style.strokeOpacity) * opacity >= 0.3 && !shape.matches('.grid, .gp-grid');
        const fillStrength = style.fill === 'none' ? 0 : parseFloat(style.fillOpacity) * opacity;
        // a filled shape with no outline still has an edge to the eye
        const isSolid = !hasStroke && fillStrength >= 0.5;
        return { shape, matrix: shape.getScreenCTM(), halfWidth: parseFloat(style.strokeWidth) / 2, isStroked, isSolid, isCover: fillStrength >= 0.85 };
      });
      for (const label of picture.querySelectorAll('text')) {
        const matrix = label.getScreenCTM();
        const written = label.textContent ?? '';
        if (!matrix || !written.trim() || !drawn(label)) continue;
        const style = getComputedStyle(label);
        const hasHalo = style.paintOrder.startsWith('stroke') && style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
        const toLabel = matrix.inverse();
          const letters: DOMRect[] = [];
        for (let at = 0; at < label.getNumberOfChars(); at += 1) {
          if (!written[at]?.trim()) continue;
          const box = label.getExtentOfChar(at);
          letters.push(new DOMRect(box.x - 0.5, box.y + 0.22 * box.height, box.width + 1, 0.56 * box.height));
        }
        for (const { shape, matrix: shapeMatrix, halfWidth, isStroked, isSolid, isCover } of shapes) {
          if (!shapeMatrix || (!isStroked && !isSolid)) continue;
          const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
          // a halo covers only what was drawn before the label
          if (hasHalo && isUnderLabel) continue;
          // the label sits on this shape as its background
          if (isCover && isUnderLabel && isSolid) {
            const middle = label.getBBox();
            if (shape.isPointInFill(new DOMPoint(middle.x + middle.width / 2, middle.y + middle.height / 2).matrixTransform(matrix).matrixTransform(shapeMatrix.inverse()))) continue;
          }
          const length = shape.getTotalLength();
          const pixelsPerUnit = Math.hypot(shapeMatrix.a, shapeMatrix.b);
          const step = 0.75 / pixelsPerUnit;
          // half the line's width, in the label's units
          const reach = isStroked ? (halfWidth * pixelsPerUnit) / Math.hypot(matrix.a, matrix.b) : 0;
          let hits = 0;
          for (let along = 0; along <= length && hits < 3; along += step) {
            const onScreen = shape.getPointAtLength(along).matrixTransform(shapeMatrix);
            if (onScreen.x < frame.left || onScreen.x > frame.right || onScreen.y < frame.top || onScreen.y > frame.bottom) continue;
            const point = onScreen.matrixTransform(toLabel);
            if (!letters.some((box) => point.x >= box.left - reach && point.x <= box.right + reach && point.y >= box.top - reach && point.y <= box.bottom + reach)) continue;
            const isHidden = shapes.some((cover) => cover.shape !== shape && cover.isCover && cover.matrix
              && shape.compareDocumentPosition(cover.shape) & Node.DOCUMENT_POSITION_FOLLOWING
              && cover.shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING
              && cover.shape.isPointInFill(onScreen.matrixTransform(cover.matrix.inverse())));
            if (!isHidden) hits += 1;
          }
          if (hits >= 3) {
            crossed.push(`${name} "${written.trim().slice(0, 30)}" is crossed by a ${shape.tagName}`);
            break;
          }
        }
        }
    });
    return crossed;
  });
}

for (const [id, figures] of Object.entries(FIGURES)) {
  test(`${id}: no line is drawn through a picture label`, async ({ page }) => {
    const pictures = figures.map((figure) => `main svg[aria-labelledby^="${figure}"]`).join(', ');
    for (const width of WIDTHS_PX) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      await page.evaluate(() => document.querySelectorAll('details').forEach((fold) => { fold.open = true; }));
      expect(await page.locator(pictures).count()).toBeGreaterThanOrEqual(figures.length);
      expect(await crossedLabels(page, pictures), `${width}px`).toEqual([]);
    }
  });
}

test('glossary: no clock hand or tick runs through a number in a term\'s picture', async ({ page }) => {
  await page.goto('/courses/ks2/glossary.html');
  for (const term of CLOCK_TERMS) {
    const picture = `#${term} svg`;
    expect(await page.locator(picture).count(), term).toBeGreaterThan(0);
    expect(await crossedLabels(page, picture), term).toEqual([]);
  }
});

for (const id of NUMBER_LINE_PAGES) {
  test(`${id}: number line pictures keep their labels at least ${LEAST_LABEL_PX}px just above phone width`, async ({ page }) => {
    for (const width of [481, 500, 520]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      const tooSmall = await page.locator('svg.ks2-qline').evaluateAll((pictures, leastPx) => pictures.flatMap((picture) => {
        const svg = picture as SVGSVGElement;
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        if (!scale) return [];
        return [...svg.querySelectorAll('text')].map((label) => ({ words: label.textContent, px: parseFloat(getComputedStyle(label).fontSize) * scale }))
          .filter((label) => label.px < leastPx)
          .map((label) => `"${label.words}" ${label.px.toFixed(2)}px`);
      }), LEAST_LABEL_PX);
      expect(tooSmall, `${width}px`).toEqual([]);
    }
  });
}
