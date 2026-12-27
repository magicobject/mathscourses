// A double cone cut by a flat sheet, for the Conic sections page of the Further Pure course.
//
// The cone is x^2 + y^2 = (RADIUS_PER_HEIGHT z)^2, cut off at z = -HEIGHT and z = HEIGHT. Every sheet is z = c + s x, or the upright
// sheet x = d. The edge of the cut is worked out from those two equations, one direction round the axis at a time, and never sketched.
// We look at the cone from a little above and from one side: spacePoint() is the one rule that turns a point of space into the picture.
// The part of an edge that is on the far side of the cone is dashed.

export const HEIGHT = 1;
/** The radius of the cone at height 1. A side of the cone climbs 1 / RADIUS_PER_HEIGHT for every 1 across. */
export const RADIUS_PER_HEIGHT = 0.62;
const TURNED = (28 * Math.PI) / 180;
const RAISED = (20 * Math.PI) / 180;

const px = (value) => (Math.round(value * 100) / 100).toString();
const list = (point) => point.map((entry) => (Math.round(entry * 1e6) / 1e6 + 0).toString()).join(',');

/** A point of space in the picture's own units: [to the right, up]. */
export function spacePoint([x, y, z]) {
  const across = x * Math.cos(TURNED) + y * Math.sin(TURNED);
  const away = -x * Math.sin(TURNED) + y * Math.cos(TURNED);
  return [across, z * Math.cos(RAISED) + away * Math.sin(RAISED)];
}
/** The direction from the picture towards the reader's eye. */
const TOWARDS_EYE = [Math.sin(TURNED) * Math.cos(RAISED), -Math.cos(TURNED) * Math.cos(RAISED), Math.sin(RAISED)];

/** Where the line of the cone in direction `angle` round the axis meets the sheet: 0, 1 or (for the upright sheet) 2 heights z. */
function heightsOnSheet(sheet, angle) {
  const reach = RADIUS_PER_HEIGHT * Math.cos(angle);
  if ('x' in sheet) return Math.abs(reach) < 1e-9 ? [] : [sheet.x / reach]; // x = z reach, with z of either sign: the angle goes all the way round
  const share = 1 - sheet.slope * reach; // z = c + s z reach
  return Math.abs(share) < 1e-9 ? [] : [sheet.height / share];
}

/** The points of the cut, as separate runs: each { points, isBehind }, in order round the cone, and only where the cone is drawn. */
export function cutEdge(sheet) {
  const STEPS = 1440;
  const runs = [];
  let run = null;
  for (let step = 0; step <= STEPS; step += 1) {
    const angle = (2 * Math.PI * step) / STEPS;
    const [z] = heightsOnSheet(sheet, angle);
    if (z === undefined || Math.abs(z) > HEIGHT) { run = null; continue; }
    const radius = RADIUS_PER_HEIGHT * z; // negative on the lower half: the opposite direction round the axis
    const point = [radius * Math.cos(angle), radius * Math.sin(angle), z];
    const outwards = [point[0], point[1], -(RADIUS_PER_HEIGHT ** 2) * z];
    const isBehind = outwards.reduce((sum, entry, axis) => sum + entry * TOWARDS_EYE[axis], 0) < 0;
    const isNewHalf = run && Math.sign(run.points.at(-1)[2]) !== Math.sign(z);
    if (!run || isNewHalf || run.isBehind !== isBehind) {
      const last = run && !isNewHalf ? [run.points.at(-1)] : [];
      run = { isBehind, points: last };
      runs.push(run);
    }
    run.points.push(point);
  }
  return runs;
}

/** One double cone with its sheet and the edge of the cut, centred on (centreX, centreY), `unit` pixels to one unit of space. */
export function drawCutCone(canvas, { name, centreX, centreY, unit, sheet, corners, side = null }) {
  const at = (point) => { const [u, v] = spacePoint(point); return [centreX + unit * u, centreY - unit * v]; };
  const path = (points) => points.map((point, index) => `${index ? 'L' : 'M'}${at(point).map(px).join(' ')}`).join(' ');
  const rim = (z, from, to) => Array.from({ length: 61 }, (_, index) => { const angle = from + ((to - from) * index) / 60; return [RADIUS_PER_HEIGHT * Math.abs(z) * Math.cos(angle), RADIUS_PER_HEIGHT * Math.abs(z) * Math.sin(angle), z]; });
  let out = `<g data-cone="${name}">`;
  // the two sides we see: the directions in which the cone turns away from the eye, for the upper half and for the lower half
  for (const z of [HEIGHT, -HEIGHT]) {
    const facing = Math.atan2(TOWARDS_EYE[1], TOWARDS_EYE[0]);
    const spread = Math.acos((RADIUS_PER_HEIGHT * Math.sign(z) * TOWARDS_EYE[2]) / Math.hypot(TOWARDS_EYE[0], TOWARDS_EYE[1]));
    const near = rim(z, facing - spread, facing + spread);
    const far = rim(z, facing + spread, facing + 2 * Math.PI - spread);
    out += `<path class="shade" fill-opacity="0.55" d="${path([[0, 0, 0], ...near])} Z"/>`;
    if (z > 0) out += `<path class="shade" fill-opacity="0.55" d="${path([...near, ...far])} Z"/>`;
    out += `<path class="line" fill="none" d="${path([near[0], [0, 0, 0], near.at(-1)])}"/><path class="line" fill="none" d="${path(near)}"/>`;
    out += `<path class="${z > 0 ? 'line' : 'guide'}" fill="none" d="${path(far)}"/>`;
  }
  out += `<polygon class="shade strip" fill-opacity="0.45" points="${corners.map((corner) => at(corner).map(px).join(',')).join(' ')}"/>`;
  out += `<polygon class="line" data-sheet="${corners.map(list).join(' ')}" points="${corners.map((corner) => at(corner).map(px).join(',')).join(' ')}"/>`;
  if (side) out += `<path class="guide" data-side="${side.map(list).join(' ')}" d="${path(side)}"/>`;
  for (const { points, isBehind } of cutEdge(sheet)) {
    const kept = points.filter((_, index) => index % 6 === 0 || index === points.length - 1);
    if (kept.length > 1) out += `<path class="${isBehind ? 'curve-b' : 'curve'}" data-cut="${kept.map(list).join(' ')}" d="${path(kept)}"/>`;
  }
  canvas.raw(`${out}</g>`);
}
