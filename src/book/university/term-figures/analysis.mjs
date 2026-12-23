// Pictures of the glossary words of Analysis, drawn at 520 wide from the functions they show
// (docs/glossary-structure.md, section 4).
import { TINT, frame, graph, numline, opts, text } from '../../alevel/term-figures/draw.mjs';

const LIMIT = 2;
const GAP = 0.5;

/** Terms of a sequence that jumps above and below its limit, with the band of width epsilon either side. */
function limitDiagram() {
  const picture = graph({ xmin: 0, xmax: 12, ymin: 0, ymax: 4, grid: false, ticks: false, xlabel: 'n', ylabel: 'u_n' });
  picture.raw(`<rect x="${picture.X(0)}" y="${picture.Y(LIMIT + GAP)}" width="${picture.w}" height="${picture.Y(LIMIT - GAP) - picture.Y(LIMIT + GAP)}" style="fill:${TINT}"/>`);
  picture.hline(LIMIT).hline(LIMIT + GAP).hline(LIMIT - GAP);
  for (let n = 1; n <= 11; n += 1) picture.point(n, LIMIT + ((-1) ** (n + 1) * 1.8) / n);
  picture.text(0, LIMIT, 'L', { anchor: 'end', dx: -14, dy: 8 });
  picture.text(9, LIMIT + GAP, 'the gap', { cls: 'small', dy: -14 });
  return picture.svg(opts('limit', 'A sequence and its limit', 'Dots for the terms of a sequence, jumping above and below a dashed line at height L. A band is shaded either side of the line. The first few dots are outside the band, and from the fourth on every dot is inside it.'));
}

const supremumDiagram = () => frame('supremum', 'The supremum of the numbers less than 3',
  'A number line from minus 1 to 5. The part to the left of 3 is thick. There is an open circle at 3, labelled supremum, to show that 3 itself is not in the set.',
  numline({ y: 100, min: -1, max: 5, ranges: [{ from: -1, to: 3 }], marks: [{ at: 3, open: true, label: 'supremum' }] }) + text(190, 180, 'the set: x < 3'), { height: 210 });

/** Rounding down: a function with a jump at every whole number. */
function continuousDiagram() {
  const picture = graph({ xmin: 0, xmax: 4, ymin: 0, ymax: 4 });
  for (let step = 0; step < 4; step += 1) picture.line(step, step, step + 1, step, { cls: 'curve' }).point(step, step).point(step + 1, step, { open: true });
  return picture.svg(opts('continuous', 'A function that is not continuous: rounding down', 'A graph like a staircase. Each step is a level line with a filled dot at its left end and an open circle at its right end, and the graph jumps up by 1 at every whole number.'));
}

export const FIGS = { limit: limitDiagram(), supremum: supremumDiagram(), continuous: continuousDiagram() };
