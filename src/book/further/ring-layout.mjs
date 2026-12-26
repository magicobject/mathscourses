// Circles spaced equally round a ring, with straight arrows between them. Used by the Congruences page (the powers of 3 modulo 7)
// and by the Groups page (the multiples of 3 and of 6 modulo 16), so both draw a cycle in the same way.

/** The centres of `count` circles round a ring, the first at the highest place and the rest clockwise. `cos` tells which side a circle is on. */
export function ringCentres(count, { centreX, centreY, ringRadius }) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (-90 + (360 * index) / count) * (Math.PI / 180);
    return { x: centreX + ringRadius * Math.cos(angle), y: centreY + ringRadius * Math.sin(angle), cos: Math.cos(angle) };
  });
}

/** An arrow from one centre to another that stops `clearance` short of each: a line, then its arrowhead. `data` is extra attributes for the line. */
export function ringArrow(from, to, { clearance, headLength = 15, headHalfWidth = 7, data = '' }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const unitX = (to.x - from.x) / length;
  const unitY = (to.y - from.y) / length;
  const startX = from.x + unitX * clearance;
  const startY = from.y + unitY * clearance;
  const tipX = to.x - unitX * clearance;
  const tipY = to.y - unitY * clearance;
  const baseX = tipX - unitX * headLength;
  const baseY = tipY - unitY * headLength;
  return `<line class="line"${data} x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${baseX.toFixed(1)}" y2="${baseY.toFixed(1)}"/>`
    + `<polygon class="arrowhead" points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX - unitY * headHalfWidth).toFixed(1)},${(baseY + unitX * headHalfWidth).toFixed(1)} ${(baseX + unitY * headHalfWidth).toFixed(1)},${(baseY - unitX * headHalfWidth).toFixed(1)}"/>`;
}
