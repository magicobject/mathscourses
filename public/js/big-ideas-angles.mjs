// The arithmetic behind the corner-cutting animation on /big-ideas/triangle-angles.html: where each corner of a
// triangle is, how wide its angle is, and where the three corners go to sit side by side on a straight line.
// Angles are in radians, in screen coordinates (x to the right, y down). No DOM: unit tested on its own.

/** A full turn. */
const TURN = 2 * Math.PI;

/** The smallest angle a random triangle may have, so that every corner is big enough to see. */
export const SMALLEST_ANGLE_DEGREES = 35;

const directionFrom = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);

/**
 * The corner of the triangle at each point: the point itself, the direction where its wedge starts and how far it
 * sweeps (clockwise on screen, always less than half a turn).
 */
export function cornerWedges(points) {
  return points.map((apex, index) => {
    const first = directionFrom(apex, points[(index + 1) % 3]);
    const second = directionFrom(apex, points[(index + 2) % 3]);
    const clockwise = (((second - first) % TURN) + TURN) % TURN;
    return clockwise <= Math.PI ? { apex, start: first, sweep: clockwise } : { apex, start: second, sweep: TURN - clockwise };
  });
}

/** The same wedges moved so that they share one apex and fill the half turn above a straight line, left to right. */
export function lineUpWedges(wedges, meetingPoint) {
  let start = Math.PI;
  return wedges.map((wedge) => {
    const moved = { apex: meetingPoint, start, sweep: wedge.sweep };
    start += wedge.sweep;
    return moved;
  });
}

/** A wedge part of the way from one place to another: progress 0 is `from`, 1 is `to`; it turns the shorter way. */
export function wedgeBetween(from, to, progress) {
  const turn = ((((to.start - from.start + Math.PI) % TURN) + TURN) % TURN) - Math.PI;
  return {
    apex: { x: from.apex.x + (to.apex.x - from.apex.x) * progress, y: from.apex.y + (to.apex.y - from.apex.y) * progress },
    start: from.start + turn * progress,
    sweep: from.sweep,
  };
}

/** The SVG path of a wedge: out along one side, round the arc, and back to the apex. */
export function wedgePath({ apex, start, sweep }, radius) {
  const at = (angle) => `${(apex.x + radius * Math.cos(angle)).toFixed(2)} ${(apex.y + radius * Math.sin(angle)).toFixed(2)}`;
  return `M${apex.x.toFixed(2)} ${apex.y.toFixed(2)} L${at(start)} A${radius} ${radius} 0 0 1 ${at(start + sweep)} Z`;
}

/**
 * A new triangle that fills the box, with no angle smaller than SMALLEST_ANGLE_DEGREES. `random` returns a number from
 * 0 up to 1, so a test can choose the triangle.
 */
export function randomTriangle(box, random = Math.random) {
  const spare = 180 - 3 * SMALLEST_ANGLE_DEGREES;
  const firstShare = random() * spare;
  const secondShare = random() * (spare - firstShare);
  const left = ((SMALLEST_ANGLE_DEGREES + firstShare) * Math.PI) / 180;
  const right = ((SMALLEST_ANGLE_DEGREES + secondShare) * Math.PI) / 180;
  // A base of length 1 with the two base angles gives the height and position of the third corner.
  const height = 1 / (1 / Math.tan(left) + 1 / Math.tan(right));
  const across = height / Math.tan(left);
  const minX = Math.min(0, across);
  const width = Math.max(1, across) - minX;
  const scale = Math.min(box.width / width, box.height / height);
  const offsetX = box.x + (box.width - width * scale) / 2 - minX * scale;
  const baseY = box.y + box.height - (box.height - height * scale) / 2;
  return [
    { x: offsetX, y: baseY },
    { x: offsetX + scale, y: baseY },
    { x: offsetX + across * scale, y: baseY - height * scale },
  ];
}
