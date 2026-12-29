import { test, expect } from './support/fixtures';
import { expectWideFigureText } from './support/wide-figure-text';
import { MECH_PAGES } from './support/mech-pages';

// On a phone, the words in a Mechanics figure are never under 12px, and no floor line or hatching runs through them.
// Both are measured on the built pages at 320px, because neither can be seen on a laptop.
const MIN_RENDERED_LABEL_PX = 12;

test.describe('Mechanics figure text on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const bookPage of MECH_PAGES) {
    test(`${bookPage.path}: figure text is at least ${MIN_RENDERED_LABEL_PX}px and clear of floor lines and hatching`, async ({ page }) => {
      await page.goto(bookPage.path);
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true; }));
      const faults = await page.evaluate((minPx) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
        const width = svg.getBoundingClientRect().width;
        const viewBoxWidth = svg.viewBox.baseVal?.width;
        if (!width || !viewBoxWidth) return []; // not displayed (a pop-up's copy of a glossary picture)
        const floorLines = Array.from(svg.querySelectorAll<SVGLineElement>('line.ground, line.ground-hatch')).map((line) => {
          const matrix = line.getScreenCTM()!;
          const end = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(matrix);
          return [end(line.x1.baseVal.value, line.y1.baseVal.value), end(line.x2.baseVal.value, line.y2.baseVal.value)];
        });
        // Whether the segment has any point inside the box, by sampling it every half pixel or so.
        const crosses = ([from, to]: DOMPoint[], box: { left: number; right: number; top: number; bottom: number }) => {
          const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) * 2) + 1;
          return Array.from({ length: steps + 1 }, (_, i) => i / steps).some((t) => {
            const x = from.x + (to.x - from.x) * t;
            const y = from.y + (to.y - from.y) * t;
            return x > box.left && x < box.right && y > box.top && y < box.bottom;
          });
        };
        return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
          const words = `"${label.textContent?.trim()}" in ${svg.getAttribute('aria-labelledby')}`;
          const found: string[] = [];
          const px = (parseFloat(getComputedStyle(label).fontSize) * width) / viewBoxWidth;
          if (px < minPx) found.push(`${px.toFixed(1)}px: ${words}`);
          // The box of the element includes room above capitals and below the baseline: trim it to the letters.
          const whole = label.getBoundingClientRect();
          const letters = { left: whole.left + 1, right: whole.right - 1, top: whole.top + whole.height * 0.24, bottom: whole.bottom - whole.height * 0.24 };
          if (floorLines.some((line) => crosses(line, letters))) found.push(`on the floor: ${words}`);
          return found;
        });
      }), MIN_RENDERED_LABEL_PX);
      expect(faults).toEqual([]);
    });
  }
});

// Nothing drawn runs through the letters of a label: no line, arrow, curve, outline or dot, at phone or desktop width.
// Every stroke of every picture is walked a pixel at a time; where a later, solid shape covers it, it cannot be seen and
// does not count. The only exceptions are these faint background rules, and only behind a label with a halo (the pale
// outline that wipes them from around its letters).
const BEHIND_A_HALO = [
  '.grid', // a graph's squared background
  '.shade-hatch', // the shading of an area under a graph, which the area's own value is written on
];

for (const width of [320, 481, 768, 1280]) {
  test.describe(`Mechanics figure labels at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const bookPage of MECH_PAGES) {
      test(`${bookPage.path}: no line, arrow or curve crosses a label at ${width}px`, async ({ page }) => {
        await page.goto(bookPage.path);
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach((details) => { details.open = true; });
          document.querySelectorAll('main [hidden]:not([data-term-figures])').forEach((element) => element.removeAttribute('hidden'));
          document.querySelectorAll('.solution').forEach((solution) => solution.classList.add('open'));
        });
        const faults = await page.evaluate((behindAHalo) => Array.from(document.querySelectorAll<SVGSVGElement>('svg.graph-svg')).flatMap((svg) => {
          if (!svg.getBoundingClientRect().width) return [];
          const drawn = Array.from(svg.querySelectorAll<SVGGeometryElement>('line, polyline, polygon, path, rect, circle, ellipse'))
            .filter((shape) => !shape.closest('defs, marker, pattern, clipPath, mask'));
          const styles = new Map(drawn.map((shape) => [shape, getComputedStyle(shape)]));
          const opacity = (element: Element) => {
            let product = 1;
            for (let node: Element | null = element; node && node !== svg; node = node.parentElement) product *= Number(getComputedStyle(node).opacity);
            return product;
          };
          const isClear = (paint: string) => paint === 'none' || paint === 'transparent' || paint.endsWith(', 0)');
          const solids = drawn.filter((shape) => {
            const style = styles.get(shape)!;
            return shape.tagName !== 'line' && !isClear(style.fill) && !style.fill.startsWith('url') && Number(style.fillOpacity) * opacity(shape) === 1;
          });
          const isCovered = (shape: SVGGeometryElement, at: DOMPoint) => solids.some((solid) =>
            solid !== shape && (shape.compareDocumentPosition(solid) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
            && solid.isPointInFill(at.matrixTransform(solid.getScreenCTM()!.inverse())));
          const visible = drawn.filter((shape) => {
            const style = styles.get(shape)!;
            const isStroked = !isClear(style.stroke) && parseFloat(style.strokeWidth) > 0 && Number(style.strokeOpacity) > 0;
            const isArrowhead = shape.tagName === 'polygon' && !isClear(style.fill);
            return (isStroked || isArrowhead) && style.visibility !== 'hidden' && style.display !== 'none' && opacity(shape) > 0;
          });
          const paths = visible.map((shape) => {
            const matrix = shape.getScreenCTM()!;
            const length = shape.getTotalLength();
            const steps = Math.ceil(length * Math.hypot(matrix.a, matrix.b) * 1.5) + 1;
            const points = Array.from({ length: steps + 1 }, (_, i) => {
              const local = shape.getPointAtLength((length * i) / steps);
              return new DOMPoint(local.x, local.y).matrixTransform(matrix);
            });
            return { shape, points };
          });
          return Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim()).flatMap((label) => {
            // The letters, in the label's own frame (a name on a tilted block is turned with it), with a pixel to spare at
            // each end: the fonts where the tests run are a little wider.
            const own = (label as SVGTextElement).getBBox();
            const toOwn = (label as SVGTextElement).getScreenCTM()!.inverse();
            const spare = Math.hypot(toOwn.a, toOwn.b); // one screen pixel, in the label's units
            const [left, right] = [own.x - spare, own.x + own.width + spare];
            const [top, bottom] = [own.y + own.height * 0.22, own.y + own.height * 0.78];
            const isInLetters = (screenPoint: DOMPoint) => {
              const at = screenPoint.matrixTransform(toOwn);
              return at.x > left && at.x < right && at.y > top && at.y < bottom;
            };
            const crossing = paths.filter(({ shape, points }) =>
              !(label.classList.contains('halo') && behindAHalo.some((selector) => shape.matches(selector))
                && (shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0) // the halo only wipes what is under it
              && points.some((point) => isInLetters(point) && !isCovered(shape, point)));
            const what = [...new Set(crossing.map(({ shape }) => `${shape.tagName}.${shape.getAttribute('class') ?? ''}`))].join(', ');
            return crossing.length ? [`"${label.textContent?.trim()}" crossed by ${what} in ${svg.getAttribute('aria-labelledby')}`] : [];
          });
        }), BEHIND_A_HALO);
        expect(faults).toEqual([]);
      });
    }
  });
}

test.describe('Mechanics picture text above phone width', () => {
  for (const bookPage of MECH_PAGES) {
    test(`${bookPage.path}: picture text is at least 12px from 481px to 1280px`, async ({ page }) => {
      await expectWideFigureText(page, bookPage.path);
    });
  }
});
