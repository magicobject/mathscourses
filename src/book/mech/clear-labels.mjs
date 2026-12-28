// The last step for a Mechanics picture: a label that a line, arrow, curve or outline would run through steps to the
// nearest clear spot. Only labels move. No line is touched, so no force changes its size, direction or point of action
// and no scale changes; a label that is already clear stays exactly where its figure put it.
//
// A tick number keeps to its axis (a time number moves sideways only, a number up the side further out only), so it
// still reads against its own mark. A name inside a block never moves: its block is drawn wide enough for it.
// test/mech-figure-text.spec.ts checks the result in the browser, on every picture, at phone and desktop width.

/** Font sizes in drawing units, at the larger (phone) size the label must be clear at. */
const PICTURE_FONT_SIZE = 32; // public/css/book-mech.css, the 720-wide pictures
const TERM_FONT_SIZE = 18; // the glossary pictures

/** An estimate of a label's width, in ems, a little generous because other machines' fonts are a little wider. */
const characterEms = (character) => (' ,.:;ilI1()|'.includes(character) ? 0.33 : 'mwMW'.includes(character) ? 0.86 : /[A-Z=+−<>×÷]/.test(character) ? 0.68 : 0.6);

const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([a-zA-Z0-9:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));

const rotation = (transform) => {
  const match = /rotate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/.exec(transform ?? '');
  if (!match) return (point) => point;
  const [angle, cx, cy] = [(Number(match[1]) * Math.PI) / 180, Number(match[2]), Number(match[3])];
  return ([x, y]) => [cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle), cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle)];
};

const pointList = (text) => {
  const numbers = text.trim().split(/[\s,]+/).map(Number);
  return Array.from({ length: numbers.length / 2 }, (_, index) => [numbers[2 * index], numbers[2 * index + 1]]);
};

const sample = (count, at) => Array.from({ length: count + 1 }, (_, index) => at(index / count));

/** The centre of a circular arc given as SVG gives it. */
function arcCentre([x1, y1], radius, isLarge, isClockwise, [x2, y2]) {
  const half = Math.hypot(x2 - x1, y2 - y1) / 2;
  const reach = Math.max(radius, half);
  const away = Math.sqrt(Math.max(0, reach * reach - half * half)) * (isLarge === isClockwise ? -1 : 1);
  return { cx: (x1 + x2) / 2 - ((y2 - y1) / (2 * half)) * away, cy: (y1 + y2) / 2 + ((x2 - x1) / (2 * half)) * away };
}

/** Points along a circular arc given as SVG gives it (its two ends and its flags). */
function arcPoints([x1, y1], radius, isLarge, isClockwise, [x2, y2]) {
  const half = Math.hypot(x2 - x1, y2 - y1) / 2;
  if (!half) return [[x2, y2]];
  const reach = Math.max(radius, half);
  const { cx, cy } = arcCentre([x1, y1], radius, isLarge, isClockwise, [x2, y2]);
  const from = Math.atan2(y1 - cy, x1 - cx);
  let turn = Math.atan2(y2 - cy, x2 - cx) - from;
  if (isClockwise && turn < 0) turn += 2 * Math.PI;
  if (!isClockwise && turn > 0) turn -= 2 * Math.PI;
  return sample(24, (t) => [cx + reach * Math.cos(from + turn * t), cy + reach * Math.sin(from + turn * t)]);
}

/** The runs of points a path draws (each run is joined; a move starts another). */
function pathRuns(d) {
  const runs = [];
  let run = [];
  let at = [0, 0];
  let start = [0, 0];
  let lastControl = null;
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let command = '';
  let index = 0;
  const next = () => Number(tokens[index++]);
  while (index < tokens.length) {
    if (/[A-Za-z]/.test(tokens[index])) command = tokens[index++];
    const isRelative = command === command.toLowerCase();
    const point = () => {
      const [x, y] = [next(), next()];
      return isRelative ? [at[0] + x, at[1] + y] : [x, y];
    };
    const kind = command.toUpperCase();
    let control = null;
    if (kind === 'Z') {
      run.push(start);
      at = start;
    } else if (kind === 'M') {
      at = point();
      start = at;
      if (run.length > 1) runs.push(run);
      run = [at];
      command = isRelative ? 'l' : 'L';
    } else if (kind === 'L') {
      at = point();
      run.push(at);
    } else if (kind === 'H' || kind === 'V') {
      const value = next();
      const axis = kind === 'H' ? 0 : 1;
      at = [...at];
      at[axis] = isRelative ? at[axis] + value : value;
      run.push(at);
    } else if (kind === 'Q' || kind === 'T') {
      control = kind === 'Q' ? point() : lastControl ? [2 * at[0] - lastControl[0], 2 * at[1] - lastControl[1]] : at;
      const [from, end] = [at, point()];
      run.push(...sample(24, (t) => [0, 1].map((i) => (1 - t) ** 2 * from[i] + 2 * (1 - t) * t * control[i] + t * t * end[i])));
      at = end;
    } else if (kind === 'C') {
      const [from, one, two, end] = [at, point(), point(), point()];
      run.push(...sample(32, (t) => [0, 1].map((i) => (1 - t) ** 3 * from[i] + 3 * (1 - t) ** 2 * t * one[i] + 3 * (1 - t) * t * t * two[i] + t ** 3 * end[i])));
      at = end;
    } else if (kind === 'A') {
      const radius = next();
      next(); // the other radius (these pictures draw circles)
      next(); // the axis rotation
      const [isLarge, isClockwise] = [next() === 1, next() === 1];
      const end = point();
      run.push(...arcPoints(at, radius, isLarge, isClockwise, end));
      at = end;
    } else {
      throw new Error(`clear-labels: a path uses "${command}", which this step does not read`);
    }
    lastControl = control;
  }
  if (run.length > 1) runs.push(run);
  return runs;
}

const closed = (points) => [...points, points[0]];

/** The runs of points one drawn element puts on the page. */
function outline(name, a) {
  const n = (key) => Number(a[key] ?? 0);
  if (name === 'line') return [[[n('x1'), n('y1')], [n('x2'), n('y2')]]];
  if (name === 'polyline') return [pointList(a.points)];
  if (name === 'polygon') return [closed(pointList(a.points))];
  if (name === 'rect') return [closed([[n('x'), n('y')], [n('x') + n('width'), n('y')], [n('x') + n('width'), n('y') + n('height')], [n('x'), n('y') + n('height')]])];
  if (name === 'circle') return [sample(32, (t) => [n('cx') + n('r') * Math.cos(2 * Math.PI * t), n('cy') + n('r') * Math.sin(2 * Math.PI * t)])];
  return pathRuns(a.d);
}

const boxOf = ({ x, y, anchor, width, size }) => {
  const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
  return [left, y - size * 0.76, left + width, y + size * 0.26];
};

/** Whether the segment from p to q has any point inside the box (Liang and Barsky's clipping). */
function crosses([p, q], [left, top, right, bottom]) {
  let [enter, leave] = [0, 1];
  for (const [step, room] of [[p[0] - q[0], p[0] - left], [q[0] - p[0], right - p[0]], [p[1] - q[1], p[1] - top], [q[1] - p[1], bottom - p[1]]]) {
    if (step === 0) {
      if (room < 0) return false;
    } else {
      const t = room / step;
      if (step < 0) enter = Math.max(enter, t);
      else leave = Math.min(leave, t);
      if (enter > leave) return false;
    }
  }
  return true;
}

/** How far the point lies outside the box (0 inside it). */
const distanceToBox = ([x, y], [left, top, right, bottom]) => Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));

const ARROW_REACH = 60; // a label this close to an arrowhead (in 32-unit lettering) is that arrow's label
const ARROW_DRIFT = 24; // and may end up this much further from it, never nearer to another arrow's head

/** Whether a moved label still reads against what it names: its own arrowhead, or its own angle. */
function stillNamesTheSameThing(label, box, heads, scale, segments) {
  if (label.angle) {
    const { cx, cy, from, turn } = label.angle;
    const [x, y] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
    const past = ((((Math.atan2(cy - y, x - cx) * 180) / Math.PI - from) * Math.sign(turn)) % 360 + 360) % 360;
    if (past > Math.abs(turn)) return false;
    const was = boxOf(label);
    const reach = Math.hypot((was[0] + was[2]) / 2 - cx, (was[1] + was[3]) / 2 - cy);
    if (Math.hypot(x - cx, y - cy) > reach + 40 * scale) return false;
    // no line or arrow may come between the angle's corner and its label
    const sight = [cx + (x - cx) * 0.15, cy + (y - cy) * 0.15, x, y];
    return !segments.some((segment) => !segment.isFaint && !segment.isMark && meet(sight, segment.ends.flat()));
  }
  if (!label.head) return true;
  const own = distanceToBox(label.head, box);
  return own <= Math.max(label.headDistance, 14 * scale) + (label.width > 120 * scale ? 3 : 1) * ARROW_DRIFT * scale && heads.every((head) => head === label.head || distanceToBox(head, box) >= own);
}

/** Whether the two straight pieces [x1, y1, x2, y2] cross. */
function meet([ax, ay, bx, by], [cx, cy, dx, dy]) {
  const side = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
  return side(ax, ay, bx, by, cx, cy) !== side(ax, ay, bx, by, dx, dy) && side(cx, cy, dx, dy, ax, ay) !== side(cx, cy, dx, dy, bx, by);
}

/** Whether the point lies inside the closed outline. */
function isInside([x, y], points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [points[i], points[j]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** The moves to try, nearest first, in units of a 32-unit label (scaled for smaller lettering). */
function movesFor(tick, scale) {
  const moves = [];
  for (let dx = -112; dx <= 112; dx += 4) {
    for (let dy = -84; dy <= 84; dy += 4) {
      // A number on the x-axis stays under its tick, or moves straight up to sit over it.
      if (tick === 'x' && dy < 0 && Math.abs(dx) > 4) continue;
      if (tick === 'x' && (Math.abs(dx) > 12 || !((dy >= 0 && dy <= 32) || (dy <= -40 && dy >= -64)))) continue;
      // A number on the y-axis stays level with its tick unless a dashed line runs along that level.
      if (tick === 'y' && (Math.abs(dy) > 24 || dx > 0 || dx < -32)) continue;
      moves.push([dx * scale, dy * scale, Math.hypot(dx * (tick === 'x' ? 6 : 1), dy * (tick === 'y' ? 6 : 1.15))]); // moving along its axis is an axis number's last resort
    }
  }
  return moves.sort((a, b) => a[2] - b[2]);
}

const TAG = /<(\/?)(svg|g|defs|line|polyline|polygon|path|rect|circle|text)\b([^>]*?)(\/?)>/g;

/**
 * The picture with every crossed label moved to the nearest spot where nothing runs through its letters and no other
 * label is in the way. A label with no clear spot near it is left where it is (the browser test then names it).
 */
export function clearLabels(svg, unresolved = []) {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1].split(/\s+/).map(Number);
  if (!viewBox) return svg;
  const [minX, minY, width, height] = viewBox;
  const size = width >= 600 ? PICTURE_FONT_SIZE : TERM_FONT_SIZE;
  const scale = size / PICTURE_FONT_SIZE;
  const isPlane = svg.includes('data-figure="xyPlane"');
  const segments = []; // { ends, isFaint }
  const labels = [];
  const groups = [(point) => point];
  const groupsWithBlock = [false];
  const groupAngles = [null]; // for an angle mark's group: the data-from and data-to it says
  const heads = []; // the middle of each arrowhead
  const shapes = []; // closed outlines: a label never moves into one, or out of the one it is in
  const groupKinds = [new Set()]; // the classes of the groups around the element
  let inDefs = 0;
  for (const match of svg.matchAll(TAG)) {
    const [whole, closing, name, body, selfClosing] = match;
    if (name === 'defs') { inDefs += closing ? -1 : 1; continue; }
    if (inDefs || name === 'svg') continue;
    if (name === 'g') {
      if (closing) { groups.pop(); groupsWithBlock.pop(); groupAngles.pop(); groupKinds.pop(); continue; }
      if (selfClosing) continue;
      const turn = rotation(attributes(body).transform);
      const outer = groups.at(-1);
      groups.push((point) => outer(turn(point)));
      groupsWithBlock.push(false);
      const about = attributes(body);
      groupKinds.push(new Set([...groupKinds.at(-1), ...(about.class ?? '').split(/\s+/)]));
      groupAngles.push(about.class === 'angle-group' && 'data-from' in about ? { from: Number(about['data-from']), turn: ((((Number(about['data-to']) - Number(about['data-from'])) % 360) + 540) % 360) - 180 } : null);
      continue;
    }
    if (closing) continue;
    const a = attributes(body);
    const classes = (a.class ?? '').split(/\s+/);
    if (name === 'text') {
      const end = svg.indexOf('</text>', match.index);
      const words = svg.slice(match.index + whole.length, end).replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/g, 'x').replace(/\u200b/g, '');
      const ems = [...words].reduce((total, character) => total + characterEms(character), 0);
      // The graphs of y against x do not mark their axis numbers, so a whole number in small lettering there is one.
      const isAxisNumber = isPlane && classes.includes('small') && /^−?\d+$/.test(words.trim());
      const tick = 'data-tick-x' in a || (isAxisNumber && a['text-anchor'] === 'middle') ? 'x' : 'data-tick-y' in a || (isAxisNumber && a['text-anchor'] === 'end') ? 'y' : null;
      const label = { tag: whole, index: match.index, x: Number(a.x), y: Number(a.y), anchor: a['text-anchor'] ?? 'start', width: ems * size, size, tick, isHaloed: classes.includes('halo'), isFixed: groupsWithBlock.at(-1) || groupKinds.at(-1).has('key') || 'transform' in a, isDimension: groupKinds.at(-1).has('dimension'), angle: groupAngles.at(-1)?.centre ? { ...groupAngles.at(-1).centre, from: groupAngles.at(-1).from, turn: groupAngles.at(-1).turn } : null };
      if (words.trim()) labels.push(label);
      continue;
    }
    if (classes.includes('body-block')) groupsWithBlock[groupsWithBlock.length - 1] = true;
    if (classes.some((c) => c.startsWith('shade'))) continue; // a shaded region is a fill, not a line
    const place = groups.at(-1);
    const turn = rotation(a.transform);
    const angle = groupAngles.at(-1);
    if (angle && name === 'path') {
      const [, ax, ay, radius, , isLarge, isClockwise, bx, by] = /M\s*(\S+) (\S+) A\s*(\S+) (\S+) \S+ (\S) (\S) (\S+) (\S+)/.exec(a.d)?.map(Number) ?? [];
      if (radius) angle.centre = arcCentre([ax, ay], radius, isLarge === 1, isClockwise === 1, [bx, by]);
    }
    if (classes.includes('arrowhead')) {
      const points = pointList(a.points).map((point) => place(turn(point)));
      heads.push([0, 1].map((i) => points.reduce((total, point) => total + point[i], 0) / points.length));
    }
    for (const run of outline(name, a)) {
      const points = run.map((point) => place(turn(point)));
      for (let i = 1; i < points.length; i += 1) segments.push({ ends: [points[i - 1], points[i]], isFaint: classes.includes('grid'), isMark: Boolean(angle) });
      if ((name === 'polygon' || name === 'rect') && !classes.includes('arrowhead')) shapes.push(points);
    }
  }
  // A label is left alone unless something all but touches it; one that must move is given more room than that.
  // The letters themselves, without the room above and below them: what decides whether a label is touched at all.
  const isTouched = (label) => {
    const [left, , right] = boxOf(label);
    const letters = [left - 2 * scale, label.y - label.size * 0.74, right + 2 * scale, label.y + label.size * 0.14];
    return segments.some((segment) => !(segment.isFaint && label.isHaloed) && crosses(segment.ends, letters));
  };
  const isClear = (label, at, others, room = 4) => {
    const box = boxOf({ ...label, ...at });
    const spare = room * scale;
    const around = [box[0] - spare, box[1] - spare / 2, box[2] + spare, box[3] + spare / 2];
    return !segments.some((segment) => !(segment.isFaint && label.isHaloed) && crosses(segment.ends, around))
      && !others.some((other) => overlaps(around, boxOf(other)));
  };
  for (const label of labels) {
    const box = boxOf(label);
    const nearest = heads.map((head) => ({ head, away: distanceToBox(head, box) })).sort((a, b) => a.away - b.away)[0];
    if (nearest && !label.tick && !label.angle && nearest.away <= ARROW_REACH * scale) [label.head, label.headDistance] = [nearest.head, nearest.away];
  }
  const moved = [];
  for (const label of labels) {
    if (label.isFixed) continue;
    const others = labels.filter((other) => other !== label);
    if (!isTouched(label)) continue;
    const move = movesFor(label.tick, scale).find(([dx, dy]) => {
      const at = { x: label.x + dx, y: label.y + dy };
      const box = boxOf({ ...label, ...at });
      const was = boxOf(label);
      const middle = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
      if (label.isDimension && dy > 0) return false; // below its own line it reads as naming the next one
      // A label never moves into a shape; only one already sitting across its outline may move out of it.
      const straddles = (shape) => shape.some((point, i) => crosses([point, shape[(i + 1) % shape.length]], was));
      if (shapes.some((shape) => (isInside(middle(box), shape) && !isInside(middle(was), shape)) || (!isInside(middle(box), shape) && isInside(middle(was), shape) && !straddles(shape)))) return false;
      return box[0] >= minX + 2 && box[2] <= minX + width - 2 && box[1] >= minY + 2 && box[3] <= minY + height - 2 && stillNamesTheSameThing(label, box, heads, scale, segments) && isClear(label, at, others);
    });
    if (!move) { unresolved.push(label.tag.replace(/<[^>]*>/g, '') || label.tag); continue; }
    label.x += move[0];
    label.y += move[1];
    moved.push(label);
  }
  const round = (value) => String(Math.round(value * 100) / 100);
  return moved.sort((a, b) => b.index - a.index).reduce((out, { tag, index, x, y }) => {
    const rewritten = tag.replace(/ x="[^"]*"/, ` x="${round(x)}"`).replace(/ y="[^"]*"/, ` y="${round(y)}"`);
    return out.slice(0, index) + rewritten + out.slice(index + tag.length);
  }, svg);
}
