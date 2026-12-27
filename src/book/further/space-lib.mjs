// More things to draw in a picture of space, for the Further Pure course: a shaded flat face, a curved arrow or an angle, marks for
// two equal lengths, and a square corner. They add to a scene() of the A-level course (src/book/alevel/figures/vectors-3d.mjs) and
// use its one drawing rule, so everything here is given in three coordinates and drawn where they say. Each drawing carries its
// data (data-corners, data-centre and so on), so a test can read back what was drawn. test-unit/further-space-lib.test.mjs.
//
// Like arrow() and mark(), each call records its points and is drawn by finish(), in the order the calls were made: call
// shadeFace() first, so that the lines are drawn on top of it.

import { label } from '../alevel/figure-lib.mjs';

const fmt = (value) => (Math.round(value * 100) / 100).toString();
const list = (point) => point.map((entry) => +entry.toFixed(6)).join(',');
const along = (point, direction, t) => point.map((entry, axis) => entry + t * direction[axis]);

/** The point at angle `t` on the circle with this centre and radius, in the plane of the unit vectors u and v (at right angles): from u towards v. */
export const circlePoint = ({ centre, u, v, radius }, t) => centre.map((entry, axis) => entry + radius * (Math.cos(t) * u[axis] + Math.sin(t) * v[axis]));

/** A shaded flat face through its corners, given in order. It has no outline. `cls` can ask for the second tint ('shade strip'). */
export function shadeFace(st, { name, corners, cls = 'shade' }) {
  st.defs.push({
    pts: corners,
    run: () => st.p.raw(`<polygon class="${cls}" data-face="${name}" data-corners="${corners.map(list).join(' ')}" points="${corners.map((corner) => st.px(corner).map(fmt).join(',')).join(' ')}"/>`),
  });
}

/** The stretch of an axis that lies in a shaded face, from the origin to `end`, drawn again on top of the face with its ticks. */
export function axisInFace(st, { name, end }) {
  st.defs.push({
    pts: [end],
    run: () => {
      const [[x1, y1], [x2, y2]] = [st.px([0, 0, 0]), st.px(end)];
      const length = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      const units = Math.max(...end);
      const ticks = Array.from({ length: Math.floor(units) }, (_, index) => {
        const [x, y] = st.px(end.map((entry) => (entry * (index + 1)) / units));
        return `<line class="tick" x1="${fmt(x - 7 * uy)}" y1="${fmt(y + 7 * ux)}" x2="${fmt(x + 7 * uy)}" y2="${fmt(y - 7 * ux)}"/>`;
      });
      st.p.raw(`<g data-axis-in-face="${name}" data-end="${list(end)}"><line class="axis" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${ticks.join('')}</g>`);
    },
  });
}

/** Faint lines in a face, each from one point to another. Labels may cross them. */
export function faintLines(st, { name, lines }) {
  st.defs.push({
    pts: lines.flat(),
    run: () => lines.forEach(([from, to]) => {
      const [[x1, y1], [x2, y2]] = [st.px(from), st.px(to)];
      st.p.raw(`<line class="guide-dot" data-faint="${name}" data-from="${list(from)}" data-to="${list(to)}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`);
    }),
  });
}

/** A label put by hand, `dx` and `dy` pixels from a point in space, for a crowded place where finish() finds no room. The other labels keep clear of it. */
export function words(st, { name, at, text, dx = 0, dy = 0, anchor = 'middle' }) {
  st.defs.push({
    pts: [at],
    run: () => {
      const [x, y] = [st.px(at)[0] + dx, st.px(at)[1] + dy];
      const width = text.length * 14;
      const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
      st.taken.push({ x0: left, x1: left + width, y0: y - 26, y1: y + 8 });
      st.p.raw(`<text class="svg-t" data-for="${name}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`);
    },
  });
}

const ARC_STEPS = 48;
/**
 * Part of a circle in space, from angle `from` to angle `to` (radians), turning from u towards v. With `head` it is a curved arrow.
 * `text` is placed beside the point `at` of the way along, or at `textRadius` from the centre when that is given.
 */
export function turn(st, { name, centre, u, v, radius, from, to, text = '', at = 0.5, cls = 'line', head = 0, textRadius = 0 }) {
  const circle = { centre, u, v, radius };
  const pointAt = (share) => circlePoint(circle, from + (to - from) * share);
  if (text && textRadius) words(st, { name, at: circlePoint({ centre, u, v, radius: textRadius }, from + (to - from) * at), text, dy: 8 });
  const samples = Array.from({ length: ARC_STEPS + 1 }, (_, index) => pointAt(index / ARC_STEPS));
  st.defs.push({
    pts: samples,
    run: () => {
      const pixels = samples.map(st.px);
      let drawn = pixels;
      let headMarkup = '';
      if (head) {
        const tip = pixels[ARC_STEPS];
        // the line stops where the head starts, and the head points along the last stretch of the arc
        const last = pixels.findLastIndex(([x, y]) => Math.hypot(tip[0] - x, tip[1] - y) >= head);
        drawn = pixels.slice(0, last + 1);
        const [bx, by] = pixels[last];
        const length = Math.hypot(tip[0] - bx, tip[1] - by);
        const [ux, uy] = [(tip[0] - bx) / length, (tip[1] - by) / length];
        const half = head * 0.4;
        headMarkup = `<polygon class="arrowhead" points="${fmt(tip[0])},${fmt(tip[1])} ${fmt(bx - half * uy)},${fmt(by + half * ux)} ${fmt(bx + half * uy)},${fmt(by - half * ux)}"/>`;
      }
      st.p.raw(`<g data-turn="${name}" data-start="${list(samples[0])}" data-end="${list(samples[ARC_STEPS])}"><path class="${cls}" fill="none" d="${drawn.map(([x, y], index) => `${index ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ')}"/>${headMarkup}</g>`);
      for (let index = 1; index < pixels.length; index += 1) st.lines.push({ a: pixels[index - 1], b: pixels[index], owner: name });
      if (text && !textRadius) {
        const middle = Math.min(ARC_STEPS - 1, Math.round(at * ARC_STEPS));
        st.items.push({ name, kind: 'segment', a: pixels[middle], b: pixels[middle + 1], text, at: pixels[middle] });
      }
    },
  });
}

/** Two short strokes across the segment from one point to another, `at` of the way along (the middle, unless told otherwise), as on every segment of the same length. */
export function equalMarks(st, { name, from, to, at = 0.5 }) {
  st.defs.push({
    pts: [from, to],
    run: () => {
      const [a, b] = [st.px(from), st.px(to)];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      const strokes = [-4, 4].map((shift) => {
        const [x, y] = [a[0] + at * (b[0] - a[0]) + shift * ux, a[1] + at * (b[1] - a[1]) + shift * uy];
        const ends = [[x - 11 * uy, y + 11 * ux], [x + 11 * uy, y - 11 * ux]];
        st.lines.push({ a: ends[0], b: ends[1], owner: name });
        return `<line class="line" x1="${fmt(ends[0][0])}" y1="${fmt(ends[0][1])}" x2="${fmt(ends[1][0])}" y2="${fmt(ends[1][1])}"/>`;
      });
      st.p.raw(`<g data-equal="${name}" data-from="${list(from)}" data-to="${list(to)}">${strokes.join('')}</g>`);
    },
  });
}

/** The square mark of a right angle at `corner`, between the directions u and v (unit vectors), `size` units along each. */
export function squareCorner(st, { name, corner, u, v, size }) {
  const points = [along(corner, u, size), along(along(corner, u, size), v, size), along(corner, v, size)];
  st.defs.push({
    pts: points,
    run: () => {
      const pixels = points.map(st.px);
      st.p.raw(`<polyline class="line" fill="none" data-square="${name}" data-corners="${points.map(list).join(' ')}" points="${pixels.map((pixel) => pixel.map(fmt).join(',')).join(' ')}"/>`);
      st.lines.push({ a: pixels[0], b: pixels[1], owner: name }, { a: pixels[1], b: pixels[2], owner: name });
    },
  });
}
