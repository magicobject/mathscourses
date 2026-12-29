// Finds drawn strokes that run through, or under, the lettering of a picture. Runs in the page (page.evaluate), so
// everything it needs is inside the function.
//
// What is measured is the ink of each letter (the font's own bounding box for that character), not the label's box, so
// a stroke that only passes through the empty space above or below the letters is not reported. A stroke is a fault when
// it comes within `clearancePx` of that ink, unless one of these general rules says it is deliberate or hidden:
//  - a grid line: the shape, or a group inside the picture, has a class containing "grid";
//  - a strike-through that is part of the maths: the shape has the class "strike";
//  - a faint hairline (under 1.8:1 against white and no wider than 1.5 units): a guide drawn to sit behind lettering;
//  - the label has its own background patch: it is painted with a halo (paint-order: stroke), or an opaque shape drawn
//    between the stroke and the label hides the stroke at that point.
// A filled shape painted after a label, over it, is reported too. Anything else needs an entry in the caller's allow-list.

export interface AllowedCrossing {
  /** The picture's aria-labelledby, or the first 70 characters of its aria-label. */
  readonly picture: string;
  /** The label's words. */
  readonly label: string;
  readonly reason: string;
}

export interface StrokeCheck {
  readonly selector: string;
  readonly clearancePx: number;
  readonly allowed: readonly AllowedCrossing[];
}

export function strokesThroughLabels({ selector, clearancePx, allowed }: StrokeCheck): string[] {
  const problems = new Set<string>();
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!context) return ['no canvas to measure lettering with'];
  const SAMPLE_PX = 0.5;
  const colourParts = (colour: string): [number, number, number, number] => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000';
    context.fillStyle = colour;
    context.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const contrastOnWhite = (colour: string, opacity: number): number => {
    const [r, g, b, a] = colourParts(colour);
    const alpha = a * opacity;
    const linear = [r, g, b].map((channel) => (channel * alpha + 255 * (1 - alpha)) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 1.05 / ((linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722 + 0.05);
  };
  const isGrid = (shape: Element, svg: Element): boolean => {
    for (let element: Element | null = shape; element && element !== svg; element = element.parentElement) {
      if ((element.getAttribute('class') ?? '').includes('grid')) return true;
    }
    return false;
  };
  /** The inked box of every letter of a label, in the label's own units. */
  const inkOf = (label: SVGTextElement): DOMRect[] => {
    const letters: { character: string; holder: Element }[] = [];
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    let isAfterSpace = true;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const holder = node.parentElement ?? label;
      if (holder.closest('title, desc')) continue;
      for (const character of (node.textContent ?? '').replace(/[\t\n\r ]+/g, ' ')) {
        if (character === ' ' && isAfterSpace) continue;
        isAfterSpace = character === ' ';
        letters.push({ character, holder });
      }
    }
    const boxes: DOMRect[] = [];
    let index = 0;
    for (const { character, holder } of letters) {
      // SVG counts in UTF-16 units.
      const at = index;
      index += character.length;
      if (!character.trim() || at >= label.getNumberOfChars()) continue;
      const style = getComputedStyle(holder);
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const ink = context.measureText(character);
      const start = label.getStartPositionOfChar(at);
      boxes.push(new DOMRect(start.x - ink.actualBoundingBoxLeft, start.y - ink.actualBoundingBoxAscent, ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight, ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent));
    }
    return boxes;
  };

  for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>(selector))) {
    if (svg.closest('[data-term-figures]') || !svg.getBoundingClientRect().width) continue;
    const name = svg.getAttribute('aria-labelledby') ?? svg.getAttribute('aria-label')?.slice(0, 70) ?? '(unnamed)';
    const labels = Array.from(svg.querySelectorAll('text')).filter((label) => label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden' && label.getClientRects().length);
    if (!labels.length) continue;
    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>('line, path, polyline, polygon, circle, ellipse, rect')).flatMap((shape) => {
      const style = getComputedStyle(shape);
      const matrix = shape.getScreenCTM();
      if (!matrix || shape.closest('defs, marker, clipPath') || style.visibility === 'hidden' || !shape.getClientRects().length) return [];
      const opacity = parseFloat(style.opacity);
      const width = style.stroke === 'none' ? 0 : parseFloat(style.strokeWidth);
      const strength = parseFloat(style.strokeOpacity) * opacity;
      const fillStrength = style.fill === 'none' ? 0 : parseFloat(style.fillOpacity) * opacity * colourParts(style.fill)[3];
      const isFaintHairline = width > 0 && width <= 1.5 && contrastOnWhite(style.stroke, strength) < 1.8;
      const isStroked = width > 0 && strength >= 0.3 && !isFaintHairline && !isGrid(shape, svg) && !shape.classList.contains('strike');
      const isSolid = width === 0 && fillStrength >= 0.5 && !isGrid(shape, svg);
      return [{ shape, matrix, halfWidthPx: (width * Math.hypot(matrix.a, matrix.b)) / 2, isStroked, isSolid, fillStrength, box: shape.getBoundingClientRect() }];
    });
    // Points along each shape, on screen: worked out once, the first time a label is near it (getPointAtLength is slow).
    const sampled = new Map<SVGGeometryElement, readonly DOMPoint[]>();
    const pointsAlong = (shape: SVGGeometryElement, shapeMatrix: DOMMatrix): readonly DOMPoint[] => {
      let points = sampled.get(shape);
      if (!points) {
        const step = SAMPLE_PX / Math.hypot(shapeMatrix.a, shapeMatrix.b);
        const length = shape.getTotalLength();
        const along: DOMPoint[] = [];
        for (let at = 0; at <= length && step > 0; at += step) along.push(shape.getPointAtLength(at).matrixTransform(shapeMatrix));
        points = along;
        sampled.set(shape, points);
      }
      return points;
    };
    for (const label of labels) {
      const words = label.textContent?.trim() ?? '';
      if (allowed.some((entry) => entry.picture === name && entry.label === words)) continue;
      const matrix = label.getScreenCTM();
      if (!matrix) continue;
      const style = getComputedStyle(label);
      const hasHalo = style.paintOrder.startsWith('stroke') && style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
      const toLabel = matrix.inverse();
      const unitsPerPx = 1 / Math.hypot(matrix.a, matrix.b);
      const ink = inkOf(label);
      const labelBox = label.getBoundingClientRect();
      for (const { shape, matrix: shapeMatrix, halfWidthPx, isStroked, isSolid, fillStrength, box } of shapes) {
        const margin = halfWidthPx + clearancePx;
        if (box.right + margin < labelBox.left || box.left - margin > labelBox.right || box.bottom + margin < labelBox.top || box.top - margin > labelBox.bottom) continue;
        const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
        const fault = (what: string) => problems.add(`${name}: ${what} "${words}" (${shape.tagName}${shape.getAttribute('class') ? `.${shape.getAttribute('class') ?? ''}` : ''})`);
        const toShape = shapeMatrix.inverse();
        if (!isUnderLabel && fillStrength >= 0.2) {
          const isOver = ink.some((letter) => shape.isPointInFill(new DOMPoint(letter.x + letter.width / 2, letter.y + letter.height / 2).matrixTransform(matrix).matrixTransform(toShape)));
          if (isOver) fault('a filled shape is painted over');
        }
        if ((!isStroked && !isSolid) || (hasHalo && isUnderLabel)) continue;
        const reach = margin * unitsPerPx;
        for (const onScreen of pointsAlong(shape, shapeMatrix)) {
          // A letter's ink can reach a little past the label's box, never by more than a few pixels.
          if (onScreen.x < labelBox.left - margin - 4 || onScreen.x > labelBox.right + margin + 4 || onScreen.y < labelBox.top - margin - 4 || onScreen.y > labelBox.bottom + margin + 4) continue;
          const point = onScreen.matrixTransform(toLabel);
          if (!ink.some((letter) => point.x > letter.left - reach && point.x < letter.right + reach && point.y > letter.top - reach && point.y < letter.bottom + reach)) continue;
          const isHidden = isUnderLabel && shapes.some((cover) => cover.shape !== shape && cover.fillStrength >= 0.85
            && Boolean(shape.compareDocumentPosition(cover.shape) & Node.DOCUMENT_POSITION_FOLLOWING)
            && Boolean(cover.shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING)
            && cover.shape.isPointInFill(onScreen.matrixTransform(cover.matrix.inverse())));
          if (!isHidden) {
            fault('a stroke runs through');
            break;
          }
        }
      }
    }
  }
  return [...problems];
}
