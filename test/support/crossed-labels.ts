// Lines, arrows and curves through picture labels, and labels printed over each other. These run in the browser
// (page.evaluate), so each function stands on its own. The crossing rule is the one test/ks3-layout.spec.ts uses: each
// letter's own box must have no drawn line, curve or shape edge running through it. Not counted: faint grid lines, a line
// hidden under a solid shape between it and the label, and a line under a label that has a halo behind its letters.

export interface LabelFault {
  picture: string;
  label: string;
  labelClass: string;
  by: string;
}

export function crossedLabelsIn(found: Element[]): LabelFault[] {
  const faults: LabelFault[] = [];
  (found as SVGSVGElement[]).forEach((picture, index) => {
    const frame = picture.getBoundingClientRect();
    if (frame.width === 0) return;
    const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0].replace(/-t$/, '');
    const drawn = (part: Element) => !part.closest('defs, marker, clipPath') && part.getClientRects().length > 0 && getComputedStyle(part).visibility !== 'hidden';
    const shapes = [...picture.querySelectorAll<SVGGeometryElement>('line, path, polyline, polygon, circle, ellipse, rect')].filter(drawn).map((shape) => {
      const style = getComputedStyle(shape);
      const opacity = parseFloat(style.opacity);
      const hasStroke = style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
      const isStroked = hasStroke && parseFloat(style.strokeOpacity) * opacity >= 0.3 && !shape.matches('.grid');
      const fillStrength = style.fill === 'none' ? 0 : parseFloat(style.fillOpacity) * opacity;
      // a filled shape with no outline still has an edge to the eye
      return { shape, matrix: shape.getScreenCTM(), halfWidth: parseFloat(style.strokeWidth) / 2, isStroked, isSolid: !hasStroke && fillStrength >= 0.5, isCover: fillStrength >= 0.85 };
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
        if (!written[at]?.trim() || written[at] === '\u200b') continue;
        const box = label.getExtentOfChar(at);
        letters.push(new DOMRect(box.x - 0.5, box.y + 0.22 * box.height, box.width + 1, 0.56 * box.height));
      }
      for (const { shape, matrix: shapeMatrix, halfWidth, isStroked, isSolid, isCover } of shapes) {
        if (!shapeMatrix || (!isStroked && !isSolid)) continue;
        const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (hasHalo && isUnderLabel) continue;
        if (isCover && isUnderLabel && isSolid) {
          const middle = label.getBBox();
          if (shape.isPointInFill(new DOMPoint(middle.x + middle.width / 2, middle.y + middle.height / 2).matrixTransform(matrix).matrixTransform(shapeMatrix.inverse()))) continue;
        }
        const length = shape.getTotalLength();
        const pixelsPerUnit = Math.hypot(shapeMatrix.a, shapeMatrix.b);
        const step = 0.75 / pixelsPerUnit;
        const reach = isStroked ? (halfWidth * pixelsPerUnit) / Math.hypot(matrix.a, matrix.b) : 0; // half the line's width
        let hits = 0;
        for (let along = 0; step > 0 && along <= length && hits < 3; along += step) {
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
          faults.push({ picture: name, label: written.replaceAll('\u200b', '').trim().slice(0, 40), labelClass: label.getAttribute('class') ?? '', by: `${shape.tagName}.${shape.getAttribute('class') ?? ''}` });
          break;
        }
      }
    }
  });
  return faults;
}

/** Two labels of one picture whose letters are printed over each other. */
export function overlappingLabelsIn(found: Element[]): LabelFault[] {
  const faults: LabelFault[] = [];
  (found as SVGSVGElement[]).forEach((picture, index) => {
    if (picture.getBoundingClientRect().width === 0) return;
    const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0].replace(/-t$/, '');
    const labels = [...picture.querySelectorAll('text')].filter((label) => label.getClientRects().length && label.textContent?.trim() && getComputedStyle(label).visibility !== 'hidden').map((label) => {
      const box = label.getBoundingClientRect();
      // without the empty space above and below the letters
      return { label, left: box.left, right: box.right, top: box.top + 0.22 * box.height, bottom: box.bottom - 0.22 * box.height };
    });
    labels.forEach((one, at) => labels.slice(at + 1).forEach((other) => {
      if (Math.min(one.right, other.right) - Math.max(one.left, other.left) <= 1 || Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top) <= 1) return;
      const words = (label: Element) => (label.textContent ?? '').replaceAll('\u200b', '').trim().slice(0, 30);
      faults.push({ picture: name, label: words(one.label), labelClass: one.label.getAttribute('class') ?? '', by: `label "${words(other.label)}"` });
    }));
  });
  return faults;
}

/** Labels that run past the edge of their picture, where they are cut off. */
export function cutLabelsIn(found: Element[]): LabelFault[] {
  return (found as SVGSVGElement[]).flatMap((picture, index) => {
    const frame = picture.getBoundingClientRect();
    if (frame.width === 0) return [];
    const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0].replace(/-t$/, '');
    return [...picture.querySelectorAll('text')].filter((label) => {
      const box = label.getBoundingClientRect();
      return box.width > 0 && (box.left < frame.left - 1 || box.right > frame.right + 1);
    }).map((label) => ({ picture: name, label: (label.textContent ?? '').replaceAll('\u200b', '').trim().slice(0, 40), labelClass: label.getAttribute('class') ?? '', by: 'the edge of the picture' }));
  });
}

/** Dots hidden behind the outline of a label drawn after them. */
export function hiddenDotsIn(found: Element[]): LabelFault[] {
  return (found as SVGSVGElement[]).flatMap((picture, index) => {
    if (picture.getBoundingClientRect().width === 0) return [];
    const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0].replace(/-t$/, '');
    const dots = [...picture.querySelectorAll('circle.pt, circle.pt-open')].filter((dot) => dot.getClientRects().length);
    return [...picture.querySelectorAll('text')].filter((label) => getComputedStyle(label).paintOrder.startsWith('stroke')).flatMap((label) => {
      const box = label.getBoundingClientRect();
      const isHidden = dots.some((dot) => {
        const spot = dot.getBoundingClientRect();
        const x = spot.left + spot.width / 2;
        const y = spot.top + spot.height / 2;
        return Boolean(dot.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING)
          && x > box.left && x < box.right && y > box.top + 0.22 * box.height && y < box.bottom - 0.22 * box.height;
      });
      return isHidden ? [{ picture: name, label: (label.textContent ?? '').replaceAll('\u200b', '').trim().slice(0, 40), labelClass: label.getAttribute('class') ?? '', by: 'hides a dot' }] : [];
    });
  });
}
