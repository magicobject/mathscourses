// Figures for The continuous uniform (rectangular) distribution topic page
// (src/pages/courses/further-statistics/continuous-uniform.html). The rectangle is drawn from the density of the waiting
// time worked in lesson 2, and the hatched strip runs over the stretch of that worked example, so a picture cannot
// disagree with the working. The description gives no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
import { frame, finish } from '../../stats/figure-lib.mjs';

/** Lesson 2's worked example: a wait that is uniform from 0 to 12, so the density is 1/12 there and 0 elsewhere. */
export const WAIT_START = 0;
export const WAIT_END = 12;
export const waitDensity = (x) => (x < WAIT_START || x > WAIT_END ? 0 : 1 / (WAIT_END - WAIT_START));
/** The stretch the worked example finds the probability of: from the start of the interval up to 5. */
export const HATCHED_FROM = 0;
export const HATCHED_TO = 5;

/** Lesson 1: two uniform densities that start at 0, one on an interval 4 wide and one on an interval 10 wide. */
export const WIDTHS = [4, 10];
/** Lesson 2: the interval of the worked example on F, and the value read off its graph. */
export const [RAMP_START, RAMP_END, RAMP_READING] = [20, 50, 40];
export const rampCumulative = (x) => (x <= RAMP_START ? 0 : x >= RAMP_END ? 1 : (x - RAMP_START) / (RAMP_END - RAMP_START));
/** Lesson 4: times rounded to the nearest 4 minutes; a true time of 25 is recorded as 24. */
export const [ROUNDING_STEP, TRUE_TIME] = [4, 25];
export const RECORDED_TIME = ROUNDING_STEP * Math.round(TRUE_TIME / ROUNDING_STEP);

export const FIGURES = {
  // ---- lesson 2: a rectangle density with part of its area hatched ----
  'continuous-uniform-rectangle': () => densityCurve({
    fn: waitDensity,
    domain: [-2, 14],
    shade: [{ from: HATCHED_FROM, to: HATCHED_TO }],
    xticks: [0, 2, 4, 6, 8, 10, 12],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'continuous-uniform-rectangle',
    title: 'A flat density from 0 to 12 with the area at its left-hand end hatched',
    desc: 'The density is a flat line at one height from x = 0 to x = 12, and 0 everywhere else, so the shape under it is a rectangle. A strip of the rectangle at the left-hand end, starting at x = 0, is hatched. Its area is the probability of a short wait.',
  }),

  // ---- lesson 1: the width fixes the height ----
  'continuous-uniform-area-one': () => {
    const s = sketch({
      figure: 'uniformRectangle',
      height: 330,
      id: 'continuous-uniform-area-one',
      title: 'The density of a uniform distribution: a rectangle from a to b with area 1',
      desc: 'A hatched rectangle stands on the x-axis from a to b. A bracket along its top says width b minus a. An arrow up its right side says height 1 over (b minus a). The rectangle is labelled area 1.',
    });
    const place = s.numberLine({ y: 250, from: 0, to: 10, ticks: [{ at: 2, text: 'a' }, { at: 7, text: 'b' }], name: 'x' });
    const [left, right] = [place(2), place(7)];
    s.box(left, 110, right - left, 140, 'area 1', { look: 'hatched' });
    s.bracket(left, right, 92, 'width b - a', { side: 'above', size: 'normal' });
    s.arrow(right + 18, 180, right + 18, 112).arrow(right + 18, 180, right + 18, 248);
    s.text(right + 32, 172, 'height', { anchor: 'start' }).text(right + 32, 200, '1/(b - a)', { anchor: 'start' });
    return s.svg();
  },
  'continuous-uniform-wide-and-narrow': () => {
    const p = frame('uniformWidths', { xmin: 0, xmax: 12, ymax: 0.3, xticks: [0, 2, 4, 6, 8, 10, 12], yticks: WIDTHS.map((width) => 1 / width), xlabel: 'x', ylabel: 'f(x)' });
    WIDTHS.forEach((width, i) => {
      const corners = [[0, 0], [0, 1 / width], [width, 1 / width], [width, 0]].map(([x, y]) => `${p.X(x)},${p.Y(y)}`);
      p.raw(`<polyline class="${i === 0 ? 'curve' : 'curve-b'}" data-width="${width}" data-height="${1 / width}" points="${corners.join(' ')}"/>`);
    });
    p.text(WIDTHS[0], 1 / WIDTHS[0], '4 wide, height 1/4', { cls: 'small', anchor: 'start', dx: 14, dy: 22 });
    p.text(WIDTHS[1], 1 / WIDTHS[1], '10 wide, height 1/10', { cls: 'small', anchor: 'end', dx: -8, dy: -14 });
    return finish('uniformWidths', p, {
      id: 'continuous-uniform-wide-and-narrow',
      title: 'Two uniform densities on one scale: a narrow tall rectangle and a wide low one',
      desc: 'A solid rectangle runs from 0 to 4 with height 0.25. A dashed rectangle runs from 0 to 10 with height 0.1. Each has area 1.',
    });
  },

  // ---- lesson 2: F is a ramp ----
  'continuous-uniform-ramp': () => densityCurve({
    fn: rampCumulative,
    domain: [10, 60],
    ymax: 1.15,
    xticks: [10, RAMP_START, 30, RAMP_READING, RAMP_END, 60],
    yticks: [{ at: rampCumulative(RAMP_READING), text: '2/3' }, 1],
    readings: [{ x: RAMP_READING }],
    xlabel: 'x',
    ylabel: 'F(x)',
    id: 'continuous-uniform-ramp',
    title: 'The graph of F for a uniform distribution from 20 to 50',
    desc: 'The graph is flat at 0 up to x = 20, then a straight line rises to 1 at x = 50, and it is flat at 1 after that. Dashed lines join x = 40 on the axis to the sloping line and across to 2/3.',
  }),

  // ---- lesson 4: a rounding error is at most half a step each way ----
  'continuous-uniform-rounding': () => {
    const s = sketch({
      figure: 'roundingError',
      height: 460,
      data: { step: ROUNDING_STEP },
      id: 'continuous-uniform-rounding',
      title: 'Which true times round to 24 minutes, and the density of the error',
      desc: 'A number line has a mark every 4 minutes: 16, 20, 24, 28 and 32. A dot at 25 has an arrow back to 24, the nearest mark. A bracket from 22 to 26 says every time in it is recorded as 24. Under it, on a second line, the error runs from minus 2 to 2, and a hatched rectangle of height 1/4 stands on that stretch: the same width as the bracket.',
    });
    const half = ROUNDING_STEP / 2;
    const [from, to] = [RECORDED_TIME - 2 * ROUNDING_STEP, RECORDED_TIME + 2 * ROUNDING_STEP];
    const marks = [-2, -1, 0, 1, 2].map((k) => RECORDED_TIME + k * ROUNDING_STEP);
    const place = s.numberLine({ y: 130, from, to, ticks: marks });
    s.text(40, 196, 'True time (minutes)', { tone: 'alt', anchor: 'start' });
    s.bracket(place(RECORDED_TIME - half), place(RECORDED_TIME + half), 48, `all recorded as ${RECORDED_TIME}`, { side: 'above' });
    for (const edge of [-half, half]) s.line(place(RECORDED_TIME + edge), 58, place(RECORDED_TIME + edge), 372, { look: 'guide' });
    s.raw(`<path class="tick" fill="none" d="M${place(TRUE_TIME)} 118 Q ${(place(TRUE_TIME) + place(RECORDED_TIME)) / 2} 76 ${place(RECORDED_TIME) + 4} 110"/>`);
    s.raw(`<polygon class="arrowhead" points="${place(RECORDED_TIME)},120 ${place(RECORDED_TIME) - 3},104 ${place(RECORDED_TIME) + 11},108"/>`);
    s.marker(place(TRUE_TIME), 130, 'dot', { data: { 'true-time': TRUE_TIME } });
    s.box(place(RECORDED_TIME - half), 272, place(RECORDED_TIME + half) - place(RECORDED_TIME - half), 100, 'height 1/4', { look: 'hatched', size: 'small' });
    s.numberLine({ y: 372, from: -2 * ROUNDING_STEP, to: 2 * ROUNDING_STEP, ticks: [-half, 0, half].map((at) => ({ at, text: String(at) })), name: 'Rounding error (minutes)' });
    return s.svg();
  },
};
