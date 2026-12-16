// Figures for the Dimensional analysis topic page (src/pages/courses/further-mechanics/dimensional-analysis.html).
// Two small helpers live here, not in the course library, because only this page uses them (plan, topic 10):
//   dimensionChain({ steps })   a "ladder" of quantities, each one built from the one above by one multiplication or
//                               division, with its dimensions beside it;
//   dimensionBalance({ left, right })  a balance: the two sides of a formula must be the same kind of thing.
// The pendulum is drawn by forceDiagram (src/book/mech/figure-lib.mjs, re-exported by the course library). Every figure
// is drawn from the data it shows and carries that data in data-* attributes; a title and a desc or it throws; the
// drawing classes are those of book-mech.css and book-alevel.css, so no new colour pairing is introduced.
import { label } from '../../alevel/figure-lib.mjs';
import { DRAWING_HELPERS } from '../../mech/figure-lib.mjs';
import { forceDiagram } from '../figure-lib.mjs';

const { fmt, esc, wrap, requireMeta, requireLabel } = DRAWING_HELPERS;

const WIDTH = 720;
const CHAIN_TOP = 16;
const CHAIN_BOX_HEIGHT = 52;
const CHAIN_GAP = 52;
const CHAIN_BOX_LEFT = 24;
const CHAIN_BOX_RIGHT = 470;

/** A small filled arrowhead pointing down, its tip at (x, y). */
const headDown = (x, y) => `<polygon class="arrowhead force-head" points="${fmt(x - 9)},${fmt(y - 16)} ${fmt(x + 9)},${fmt(y - 16)} ${fmt(x)},${fmt(y)}"/>`;

/**
 * steps: [{ name, dims, step? }]: the quantity's name, its dimensions written as label() text ("L T^-1"), and, from the
 * second step on, the operation that builds it from the step above ("÷ time"). Drawn top to bottom.
 */
export function dimensionChain({ steps, id, title, desc }) {
  requireMeta('dimensionChain', { id, title, desc });
  if (!Array.isArray(steps) || steps.length < 2) throw new Error('dimensionChain: give at least two steps');
  steps.forEach((s, i) => {
    requireLabel('dimensionChain', 'a quantity', s.name);
    requireLabel('dimensionChain', `${s.name}'s dimensions`, s.dims);
    if (i > 0) requireLabel('dimensionChain', `the step to ${s.name}`, s.step);
  });
  const pieces = steps.map((s, i) => {
    const top = CHAIN_TOP + i * (CHAIN_BOX_HEIGHT + CHAIN_GAP);
    const box = `<rect class="wedge" x="${CHAIN_BOX_LEFT}" y="${top}" width="${CHAIN_BOX_RIGHT - CHAIN_BOX_LEFT}" height="${CHAIN_BOX_HEIGHT}" rx="8"/>`
      + `<text class="svg-t small" x="${CHAIN_BOX_LEFT + 16}" y="${top + 34}" text-anchor="start">${label(s.name)}</text>`
      + `<text class="svg-t" x="${CHAIN_BOX_RIGHT - 16}" y="${top + 36}" text-anchor="end">${label(s.dims)}</text>`;
    const link = i === 0 ? '' : (() => {
      const x = 150;
      const from = top - CHAIN_GAP;
      return `<line class="axis" x1="${x}" y1="${fmt(from + 2)}" x2="${x}" y2="${fmt(top - 14)}"/>${headDown(x, top - 1)}`
        + `<text class="svg-t small alt" x="${x + 22}" y="${fmt(from + CHAIN_GAP / 2 + 8)}" text-anchor="start">${label(s.step)}</text>`;
    })();
    return `<g class="chain-step" data-quantity="${esc(s.name)}" data-dims="${esc(s.dims)}"${i > 0 ? ` data-step="${esc(s.step)}"` : ''}>${link}${box}</g>`;
  });
  const height = CHAIN_TOP + steps.length * (CHAIN_BOX_HEIGHT + CHAIN_GAP) - CHAIN_GAP + 16;
  return wrap('dimensionChain', { id, title, desc }, WIDTH, height, pieces.join(''), ` data-steps="${steps.length}"`);
}

/**
 * A balance with a pan on each side. left and right: { formula, dims } as label() text; the beam is level, because a
 * formula that is consistent has the same dimensions on both sides.
 */
export function dimensionBalance({ left, right, id, title, desc }) {
  requireMeta('dimensionBalance', { id, title, desc });
  for (const [side, pan] of [['left', left], ['right', right]]) {
    requireLabel('dimensionBalance', `the ${side} formula`, pan?.formula);
    requireLabel('dimensionBalance', `the ${side} dimensions`, pan?.dims);
  }
  const beamY = 190;
  const pivotX = WIDTH / 2;
  const panX = { left: 170, right: 550 };
  const panY = 300;
  const pan = (side, { formula, dims }) => {
    const x = panX[side];
    return `<g class="balance-pan" data-side="${side}" data-formula="${esc(formula)}" data-dims="${esc(dims)}">`
      + `<line class="axis" x1="${x}" y1="${beamY}" x2="${x - 90}" y2="${panY}"/><line class="axis" x1="${x}" y1="${beamY}" x2="${x + 90}" y2="${panY}"/>`
      + `<line class="ground" x1="${x - 120}" y1="${panY}" x2="${x + 120}" y2="${panY}"/>`
      + `<rect class="wedge" x="${x - 110}" y="${panY - 96}" width="220" height="90" rx="8"/>`
      + `<text class="svg-t" x="${x}" y="${panY - 58}" text-anchor="middle">${label(formula)}</text>`
      + `<text class="svg-t small" x="${x}" y="${panY - 22}" text-anchor="middle">${label(dims)}</text></g>`;
  };
  const body = [
    `<line class="ground" x1="${panX.left}" y1="${beamY}" x2="${panX.right}" y2="${beamY}"/>`,
    `<polygon class="wedge" points="${pivotX},${beamY} ${pivotX - 40},${beamY + 150} ${pivotX + 40},${beamY + 150}"/>`,
    `<line class="ground" x1="${pivotX - 90}" y1="${beamY + 150}" x2="${pivotX + 90}" y2="${beamY + 150}"/>`,
    pan('left', left),
    pan('right', right),
    `<text class="svg-t small" x="${pivotX}" y="${beamY - 24}" text-anchor="middle">level: the same dimensions</text>`,
  ];
  return wrap('dimensionBalance', { id, title, desc }, WIDTH, 360, body.join(''), ' data-level="true"', '', 140);
}

export const FIGURES = {
  // ---- lesson 2: building dimensions from definitions ----
  'dimensional-analysis-chain': () => dimensionChain({
    id: 'dimensional-analysis-chain',
    title: 'A ladder of dimensions, from length to power',
    desc: 'Six boxes, one under another, each joined to the next by an arrow. Length has dimensions L. Divide by a time to get velocity, L T to the power minus 1. Divide by a time again to get acceleration, L T to the power minus 2. Multiply by a mass to get force, M L T to the power minus 2. Multiply by a length to get energy, M L squared T to the power minus 2. Divide by a time to get power, M L squared T to the power minus 3.',
    steps: [
      { name: 'length', dims: 'L' },
      { name: 'velocity', dims: 'L T^-1', step: '÷ time' },
      { name: 'acceleration', dims: 'L T^-2', step: '÷ time' },
      { name: 'force', dims: 'M L T^-2', step: '× mass' },
      { name: 'energy', dims: 'M L^2 T^-2', step: '× length' },
      { name: 'power', dims: 'M L^2 T^-3', step: '÷ time' },
    ],
  }),

  // ---- lesson 3: adding needs the same dimensions ----
  'dimensional-analysis-balance': () => dimensionBalance({
    id: 'dimensional-analysis-balance',
    title: 'Both sides of a formula must be the same kind of thing',
    desc: 'A balance with a level beam. The left pan holds v squared, with dimensions L squared T to the power minus 2. The right pan holds u squared plus 2 a s, with dimensions L squared T to the power minus 2. The beam is level because the two sides have the same dimensions.',
    left: { formula: 'v^2', dims: 'L^2 T^-2' },
    right: { formula: 'u^2 + 2as', dims: 'L^2 T^-2' },
  }),

  // ---- lesson 5: finding the powers in a formula ----
  'dimensional-analysis-pendulum': () => forceDiagram({
    id: 'dimensional-analysis-pendulum',
    title: 'The bob of a simple pendulum, with the forces on it',
    desc: 'A particle labelled bob, mass m. An arrow labelled T points up and to the left, along the string, towards the point the string hangs from. An arrow labelled mg points straight down: the weight.',
    body: 'particle',
    bodyLabel: 'bob, mass m',
    forces: [{ label: 'T', angle: 110 }, { label: 'mg', angle: 270 }],
  }),
};
