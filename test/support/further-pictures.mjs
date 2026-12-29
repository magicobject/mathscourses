// What a Further Pure page shows in its pictures, read in the browser: used by test/further-label-crossings.spec.ts and to pin
// test/support/further-numbers-shown.json.

/** Runs in the page: opens every solution and hidden step that holds a picture. */
export function openEveryPicture() {
  document.querySelectorAll('details').forEach((details) => { details.open = true; });
  document.querySelectorAll('.solution, [hidden]').forEach((part) => {
    if (!part.closest('[data-term-figures]') && part.querySelector('svg')) part.hidden = false;
  });
}

/**
 * Runs in the page: for each picture, the scale numbers and origin names a reader can see (not under a shape that covers them, nor
 * wiped out, even in part, by the halo of words drawn later), and how many labels the picture has.
 * @returns {Record<string, { numbers: string[], labels: number }>} by picture id
 */
export function shownNumbers() {
  // The share of a number's ink that another label's halo may cover before the number counts as lost. A covered "1" measured
  // 0.38 and more; the closest neighbours that leave a number readable measured 0.19.
  const COVERED_SHARE = 0.25;
  const pen = document.createElement('canvas').getContext('2d');
  const pictures = {};
  for (const svg of document.querySelectorAll('main svg.graph-svg, main svg.term-svg')) {
    const picture = (svg.getAttribute('aria-labelledby') ?? '').split(' ')[0] || svg.getAttribute('aria-label');
    if (!svg.getBoundingClientRect().width || svg.closest('.term-pop')) continue;
    const labels = [...svg.querySelectorAll('text')].filter((text) => text.textContent.trim() && text.getClientRects().length);
    const covers = [...svg.querySelectorAll('polygon, path, rect')].filter((shape) => !shape.closest('defs, marker') && getComputedStyle(shape).fill !== 'none' && Number(getComputedStyle(shape).fillOpacity) >= 0.85);
    const middleOf = (label) => {
      const box = label.getBBox();
      return new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(label.getScreenCTM());
    };
    const isLater = (label, other) => Boolean(label.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
    // The box of a label's own ink on the screen (not its line box, which holds room for ascenders and descenders), grown by
    // "grow" of the picture's units for a halo.
    const inkOf = (label, grow) => {
      const style = getComputedStyle(label);
      pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const ink = pen.measureText(label.textContent.trim());
      const box = label.getBBox();
      const baseline = label.getStartPositionOfChar(0).y;
      const matrix = label.getScreenCTM();
      const from = new DOMPoint(box.x - grow, baseline - ink.actualBoundingBoxAscent - grow).matrixTransform(matrix);
      const to = new DOMPoint(box.x + box.width + grow, baseline + ink.actualBoundingBoxDescent + grow).matrixTransform(matrix);
      return { left: from.x, right: to.x, top: from.y, bottom: to.y };
    };
    const isHidden = (label) => {
      const middle = middleOf(label);
      if (covers.some((shape) => isLater(label, shape) && shape.isPointInFill(middle.matrixTransform(shape.getScreenCTM().inverse())))) return true;
      return labels.some((other) => {
        if (other === label || !isLater(label, other) || !getComputedStyle(other).paintOrder.startsWith('stroke') || getComputedStyle(other).stroke === 'none') return false;
        // any large part counts, not only the middle: a halo over the top of "1" leaves only its foot
        const own = inkOf(label, 0);
        const halo = inkOf(other, parseFloat(getComputedStyle(other).strokeWidth) / 2);
        const width = Math.min(own.right, halo.right) - Math.max(own.left, halo.left);
        const height = Math.min(own.bottom, halo.bottom) - Math.max(own.top, halo.top);
        return width > 0 && height > 0 && width * height > COVERED_SHARE * (own.right - own.left) * (own.bottom - own.top);
      });
    };
    const numbers = labels.filter((label) => /^([\u2212-]?(\d+(\.\d+)?i?|i)|O)$/.test(label.textContent.trim()) && !isHidden(label));
    pictures[picture] = { labels: labels.length, numbers: numbers.map((label) => label.textContent.trim().replace('\u2212', '-')).sort() };
  }
  return pictures;
}

/** Runs in the page: every label of every picture that a shape runs through, or that reaches past the edge of its picture. */
export function crossedLabels(exempt) {
  const found = [];
  for (const svg of document.querySelectorAll('main svg.graph-svg, main svg.term-svg')) {
    const frame = svg.getBoundingClientRect();
    const picture = (svg.getAttribute('aria-labelledby') ?? '').split(' ')[0];
    if (!frame.width || !frame.height || svg.closest('.term-pop') || exempt.includes(picture)) continue;
    const isDrawn = (part) => !part.closest('defs, marker, clipPath') && part.getClientRects().length > 0 && getComputedStyle(part).visibility !== 'hidden';
    const shapes = Array.from(svg.querySelectorAll('line, path, polyline, polygon, circle, ellipse, rect')).filter(isDrawn).map((shape) => {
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
    const placed = [];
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
      const isNumber = /^[\u2212-]?(\d+(\.\d+)?i?|i)$/.test(words);
      const isScaleNumber = label.classList.contains('scale-x') || label.classList.contains('scale-y') || Boolean(label.previousElementSibling?.matches('line.tick'));
      const toLabel = matrix.inverse();
      const letters = [];
      for (let at = 0; at < label.getNumberOfChars(); at += 1) {
        if (!written[at]?.trim()) continue;
        const b = label.getExtentOfChar(at);
        letters.push(new DOMRect(b.x - 0.5, b.y + 0.22 * b.height, b.width + 1, 0.56 * b.height));
      }
      const isCoveredByAShape = shapes.some((cover) => cover.isCover && cover.isSolid && cover.matrix && !(cover.shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING)
        && cover.shape.isPointInFill(new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(matrix).matrixTransform(cover.matrix.inverse())));
      if (!isCoveredByAShape) {
        const boxes = letters.map((b) => {
          const [from, to] = [new DOMPoint(b.left + 0.5, b.top), new DOMPoint(b.right - 0.5, b.bottom)].map((c) => c.matrixTransform(matrix));
          return new DOMRect(from.x, from.y, to.x - from.x, to.y - from.y);
        });
        for (const other of placed) {
          const needsAGap = isNumber || other.isNumber;
          const collides = boxes.some((a) => other.boxes.some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > (needsAGap ? -2 : 1)
            && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2));
          if (collides) found.push(`${picture}: "${words}" ${needsAGap ? 'touches' : 'overlaps'} "${other.words}"`);
        }
        placed.push({ words, isNumber, boxes });
      }
      for (const { shape, matrix: shapeMatrix, halfWidth, isStroked, isSolid, isCover } of shapes) {
        if (!shapeMatrix || (!isStroked && !isSolid)) continue;
        const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
        const classes = shape.getAttribute('class') ?? '';
        const isCurve = /(^| )(curve|curve-b|curve-c|tangent)( |$)/.test(classes) || (!isScaleNumber && !isNumber && /(^| )axis( |$)/.test(classes));
        if (hasHalo && isUnderLabel && !isCurve) continue;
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
