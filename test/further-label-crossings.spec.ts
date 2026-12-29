import { test, expect } from './support/fixtures';
import { FURTHER_PAGES } from './support/further-pages';

// No line, curve, guide or edge may run through the words on a Further Pure picture: a dashed line through "-1" reads as "+1".
// A label is let off when it sits on its own patch: a halo (paint-order: stroke) drawn after the line, or a solid shape under it.
// A halo from the stylesheet does not let off a CURVE: it would cut a gap in the curve, so the label has to be moved instead.
// (A halo written on the label itself is the A-level helpers' deliberate choice and is left alone.)
// The check is the same at a phone and a laptop width, because the label size differs between them (public/css/book-further.css).

// These two cross words out on purpose: the row and column struck out of a matrix, and the pairs that cancel in a series.
const STRIKE_THROUGH_PICTURES = ['tf-minor-t', 'tf-telescoping-series-t'];

/** Runs in the page: every label of every picture that a shape runs through, or that reaches past the edge of its picture. */
function crossedLabels(exempt: string[]): string[] {
  const found: string[] = [];
  for (const svg of document.querySelectorAll<SVGSVGElement>('main svg.graph-svg')) {
    const frame = svg.getBoundingClientRect();
    const picture = (svg.getAttribute('aria-labelledby') ?? '').split(' ')[0];
    if (!frame.width || !frame.height || svg.closest('.term-pop') || exempt.includes(picture)) continue;
    const isDrawn = (part: Element) => !part.closest('defs, marker, clipPath') && part.getClientRects().length > 0 && getComputedStyle(part).visibility !== 'hidden';
    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>('line, path, polyline, polygon, circle, ellipse, rect')).filter(isDrawn).map((shape) => {
      const style = getComputedStyle(shape);
      const opacity = parseFloat(style.opacity);
      const hasStroke = style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
      const fillStrength = style.fill === 'none' ? 0 : parseFloat(style.fillOpacity) * opacity;
      return {
        shape,
        matrix: shape.getScreenCTM(),
        halfWidth: parseFloat(style.strokeWidth) / 2,
        isStroked: hasStroke && parseFloat(style.strokeOpacity) * opacity >= 0.3 && !shape.matches('[class*="grid"]'),
        isSolid: !hasStroke && fillStrength >= 0.5,
        isCover: fillStrength >= 0.85,
      };
    });
    const labels = Array.from(svg.querySelectorAll('text')).filter((text) => text.textContent?.trim() && isDrawn(text));
    for (const label of labels) {
      const matrix = label.getScreenCTM();
      if (!matrix) continue;
      const written = label.textContent ?? '';
      const words = written.trim();
      const box = label.getBBox();
      const inset = 0.17 * box.height;
      const corners = [[box.x, box.y + inset], [box.x + box.width, box.y + inset], [box.x + box.width, box.y + box.height - inset], [box.x, box.y + box.height - inset]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
      const past = Math.max(...corners.map((c) => Math.max(frame.left - c.x, c.x - frame.right, frame.top - c.y, c.y - frame.bottom)));
      if (past > 0.5) found.push(`${picture}: "${words}" is ${past.toFixed(1)}px past the picture's edge`);

      const style = getComputedStyle(label);
      const hasHalo = style.paintOrder.startsWith('stroke') && style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
      const isHaloWrittenOnLabel = (label.getAttribute('style') ?? '').includes('paint-order');
      const toLabel = matrix.inverse();
      const letters: DOMRect[] = [];
      for (let at = 0; at < label.getNumberOfChars(); at += 1) {
        if (!written[at]?.trim()) continue;
        const b = label.getExtentOfChar(at);
        letters.push(new DOMRect(b.x - 0.5, b.y + 0.22 * b.height, b.width + 1, 0.56 * b.height));
      }
      for (const { shape, matrix: shapeMatrix, halfWidth, isStroked, isSolid, isCover } of shapes) {
        if (!shapeMatrix || (!isStroked && !isSolid)) continue;
        const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
        const isCurve = /(^| )(curve|curve-b|curve-c|tangent)( |$)/.test(shape.getAttribute('class') ?? '');
        if (hasHalo && isUnderLabel && (isHaloWrittenOnLabel || !isCurve)) continue;
        if (isCover && isUnderLabel && isSolid) {
          const middle = new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(matrix).matrixTransform(shapeMatrix.inverse());
          if (shape.isPointInFill(middle)) continue;
        }
        const length = shape.getTotalLength();
        const pixelsPerUnit = Math.hypot(shapeMatrix.a, shapeMatrix.b);
        const step = 0.75 / pixelsPerUnit;
        const reach = isStroked ? (halfWidth * pixelsPerUnit) / Math.hypot(matrix.a, matrix.b) : 0;
        let hits = 0;
        for (let along = 0; along <= length && hits < 3 && step > 0; along += step) {
          const onScreen = shape.getPointAtLength(along).matrixTransform(shapeMatrix);
          if (onScreen.x < frame.left || onScreen.x > frame.right || onScreen.y < frame.top || onScreen.y > frame.bottom) continue;
          const point = onScreen.matrixTransform(toLabel);
          if (!letters.some((b) => point.x >= b.left - reach && point.x <= b.right + reach && point.y >= b.top - reach && point.y <= b.bottom + reach)) continue;
          const isHidden = shapes.some((cover) => cover.shape !== shape && cover.isCover && cover.matrix
            && shape.compareDocumentPosition(cover.shape) & Node.DOCUMENT_POSITION_FOLLOWING
            && cover.shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING
            && cover.shape.isPointInFill(onScreen.matrixTransform(cover.matrix.inverse())));
          if (!isHidden) hits += 1;
        }
        if (hits >= 3) {
          found.push(`${picture}: "${words}" is crossed by a ${shape.tagName}.${shape.getAttribute('class') ?? ''}`);
          break;
        }
      }
    }
  }
  return found;
}

for (const viewport of [{ width: 390, height: 900 }, { width: 1280, height: 900 }]) {
  test.describe(`Further Pure pictures: nothing runs through a label at ${viewport.width}px`, () => {
    test.use({ viewport });

    for (const bookPage of FURTHER_PAGES) {
      test(`${bookPage.path}: no line runs through a picture label at ${viewport.width}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach((details) => { details.open = true; });
          document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => {
            if (!part.closest('[data-term-figures]') && part.querySelector('svg')) part.hidden = false;
          });
        });
        expect(await page.evaluate(crossedLabels, STRIKE_THROUGH_PICTURES)).toEqual([]);
      });
    }
  });
}
