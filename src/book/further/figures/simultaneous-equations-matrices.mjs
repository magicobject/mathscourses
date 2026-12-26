// Figures for the Simultaneous equations with matrices page (src/pages/courses/further-pure/simultaneous-equations-matrices.html).
// Section 5: the three things two straight lines can do. Each line is drawn from the three numbers of its equation a x + b y = c,
// so a picture cannot disagree with the text.
import { plane } from '../../alevel/figure-lib.mjs';

/** Each pair of equations, as [a, b, c] for a x + b y = c. */
export const PAIRS = Object.freeze({
  crossing: Object.freeze([Object.freeze([2, 3, 7]), Object.freeze([1, -1, 1])]),
  parallel: Object.freeze([Object.freeze([1, 2, 3]), Object.freeze([1, 2, 5])]),
  same: Object.freeze([Object.freeze([1, 2, 3]), Object.freeze([2, 4, 6])]),
});

export const determinantOf = ([[a, b], [c, d]]) => a * d - b * c;

/** The point on both lines of a pair whose determinant is not 0. */
export function meetingPoint(pair) {
  const [[a, b, e], [c, d, f]] = pair;
  const det = determinantOf(pair);
  if (det === 0) throw new Error('meetingPoint: the lines do not cross at one point');
  return [(e * d - b * f) / det, (a * f - e * c) / det];
}

const MARGIN = { left: 56, right: 40, top: 44, bottom: 52 };
const WIDTH = 540;

/** A plane with the same scale on both axes. The numbers in `leaveOut` are not written under the x-axis, because a line runs through their place. */
function squarePlane([xmin, xmax], [ymin, ymax], leaveOut) {
  const unit = (WIDTH - MARGIN.left - MARGIN.right) / (xmax - xmin);
  const height = Math.round((unit * (ymax - ymin) + MARGIN.top + MARGIN.bottom) * 100) / 100;
  return { p: plane({ xmin, xmax, ymin, ymax, width: WIDTH, height, ...MARGIN, xtickFormat: (x) => (leaveOut.includes(Math.round(x)) ? '' : String(x)) }), unit };
}

/** The line a x + b y = c across the whole picture (b is never 0 here), inside a group that carries its three numbers. */
function equationLine(p, [a, b, c], cls) {
  p.raw(`<g data-line="${a},${b},${c}">`);
  p.line(p.xmin, (c - a * p.xmin) / b, p.xmax, (c - a * p.xmax) / b, { cls });
  p.raw('</g>');
}

/** The words of an equation: "2x + 3y = 7", "x - y = 1". */
export function equationText([a, b, c]) {
  const term = (coefficient, letter) => `${Math.abs(coefficient) === 1 ? '' : Math.abs(coefficient)}${letter}`;
  return `${a < 0 ? '-' : ''}${term(a, 'x')} ${b < 0 ? '-' : '+'} ${term(b, 'y')} = ${c}`;
}

const finish = (p, unit, pair, words) => p.svg({ ...words, cls: 'graph-svg equations' }).replace('<svg ', `<svg data-unit="${Math.round(unit * 100) / 100}" data-det="${determinantOf(pair)}" `);

export const FIGURES = {
  'simultaneous-equations-matrices-crossing': () => {
    const pair = PAIRS.crossing;
    const { p, unit } = squarePlane([-1, 5], [-2, 3], [4]);
    equationLine(p, pair[0], 'curve');
    equationLine(p, pair[1], 'curve-b');
    const [x, y] = meetingPoint(pair);
    p.point(x, y, { label: `(${x}, ${y})`, anchor: 'start', dx: 34, dy: 8 });
    p.text(0.2, 2.65, equationText(pair[0]), { anchor: 'start' });
    p.text(3.45, 1.8, equationText(pair[1]), { anchor: 'start' });
    p.text(2.4, -1.6, 'one solution', { anchor: 'start' });
    return finish(p, unit, pair, {
      id: 'simultaneous-equations-matrices-crossing',
      title: 'Two lines that cross once',
      desc: `Axes marked x and y with the same scale on both. The solid line ${equationText(pair[0])} falls from left to right and the dashed line ${equationText(pair[1])} rises. They cross at one marked point, (${x}, ${y}). The words one solution are written on the picture.`,
    });
  },
  'simultaneous-equations-matrices-parallel': () => {
    const pair = PAIRS.parallel;
    const { p, unit } = squarePlane([-1, 6], [-1.6, 4], [4, 6]);
    equationLine(p, pair[0], 'curve');
    equationLine(p, pair[1], 'curve-b');
    p.text(1.3, 3.2, equationText(pair[1]), { anchor: 'start' });
    p.text(1.1, -1.35, equationText(pair[0]), { anchor: 'start' });
    p.text(5.9, 2.5, 'no solution', { anchor: 'end' });
    return finish(p, unit, pair, {
      id: 'simultaneous-equations-matrices-parallel',
      title: 'Two parallel lines',
      desc: `Axes marked x and y with the same scale on both. The solid line ${equationText(pair[0])} and, above it, the dashed line ${equationText(pair[1])} both fall from left to right with the same gradient, so they never meet. The words no solution are written on the picture.`,
    });
  },
  'simultaneous-equations-matrices-same': () => {
    const pair = PAIRS.same;
    const { p, unit } = squarePlane([-1, 6], [-1, 4], [4]);
    equationLine(p, pair[0], 'curve');
    equationLine(p, pair[1], 'curve-b');
    p.text(0.3, 2.2, equationText(pair[0]), { anchor: 'start' });
    p.text(3, 0.5, equationText(pair[1]), { anchor: 'start' });
    p.text(5.9, 3.4, 'every point of the line', { anchor: 'end' });
    // The solid line is drawn wide, so that it shows on both sides of the dashed line that lies on it.
    const widened = (svg) => svg.replace(/(<line class="curve" [^/]*)\/>/, '$1 style="stroke-width:12"/>');
    return widened(finish(p, unit, pair, {
      id: 'simultaneous-equations-matrices-same',
      title: 'One line written twice',
      desc: `Axes marked x and y with the same scale on both. The solid line ${equationText(pair[0])} has the dashed line ${equationText(pair[1])} lying exactly on top of it. The solid line is drawn wider, so that both can be seen. The words every point of the line are written on the picture.`,
    }));
  },
};
