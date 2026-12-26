// Figures for the Further Pure "Proof by induction" page (src/pages/courses/further-pure/induction.html).
//
// Two pictures of the page's own model, a row of dominoes. Lesson 1: the first falls (the basis) and each knocks over the next (the
// step). Lesson 7: every step works, but the first domino never falls, so nothing happens.
import { plane } from '../../alevel/figure-lib.mjs';

const FLOOR = 235;
const DOMINO = { width: 22, height: 110 };
const TIP_DEGREES = 24;
/** The dominoes, left to right. The dots stand for all the ones between P(3) and P(k). */
export const ROW = Object.freeze([
  { x: 45, name: 'P(1)' }, { x: 125, name: 'P(2)' }, { x: 205, name: 'P(3)' }, { x: 285, name: null }, { x: 370, name: 'P(k)' }, { x: 465, name: 'P(k+1)' },
]);

const blank = (width, height) => plane({ width, height, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });

function drawRow(p, { firstTips }) {
  p.raw(`<line class="line" x1="10" y1="${FLOOR}" x2="530" y2="${FLOOR}"/>`);
  ROW.forEach(({ x, name }, index) => {
    if (name === null) {
      for (const shift of [-16, 0, 16]) p.raw(`<circle class="arrowhead" cx="${x + shift}" cy="${FLOOR - 50}" r="4"/>`);
      return;
    }
    const tips = firstTips && index === 0;
    // a domino that tips turns about its lower right-hand corner
    const turned = tips ? ` transform="rotate(${TIP_DEGREES} ${x + DOMINO.width / 2} ${FLOOR})"` : '';
    p.raw(`<g data-domino="${name}" data-state="${tips ? 'tipping' : 'upright'}"${turned}><rect class="shade" x="${x - DOMINO.width / 2}" y="${FLOOR - DOMINO.height}" width="${DOMINO.width}" height="${DOMINO.height}"/><rect class="line" fill="none" x="${x - DOMINO.width / 2}" y="${FLOOR - DOMINO.height}" width="${DOMINO.width}" height="${DOMINO.height}"/></g>`);
    p.note(x, FLOOR + 36, name, { anchor: 'middle' });
  });
}

/** A curved arrow over the row, from above one domino to above the next. */
function stepArrow(p, from, to) {
  const [x1, x2, y] = [ROW[from].x + 6, ROW[to].x - 6, FLOOR - DOMINO.height - 8];
  const [controlX, controlY] = [(x1 + x2) / 2, y - 40];
  const length = Math.hypot(x2 - controlX, y - controlY);
  const [unitX, unitY] = [(x2 - controlX) / length, (y - controlY) / length];
  const [neckX, neckY] = [x2 - 13 * unitX, y - 13 * unitY];
  p.raw(`<path class="line" fill="none" data-step="${from},${to}" d="M${x1} ${y} Q${controlX} ${controlY} ${neckX.toFixed(1)} ${neckY.toFixed(1)}"/>`);
  p.raw(`<polygon class="arrowhead" points="${x2},${y} ${(neckX - 6 * unitY).toFixed(1)},${(neckY + 6 * unitX).toFixed(1)} ${(neckX + 6 * unitY).toFixed(1)},${(neckY - 6 * unitX).toFixed(1)}"/>`);
}

export const FIGURES = {
  'induction-dominoes': () => {
    const p = blank(540, 285);
    drawRow(p, { firstTips: true });
    stepArrow(p, 4, 5);
    p.note(10, 28, 'Basis:');
    p.note(10, 70, 'P(1) is true');
    p.note(418, 28, 'Step: P(k) makes', { anchor: 'middle' });
    p.note(418, 70, 'P(k+1) true', { anchor: 'middle' });
    return p.svg({
      id: 'induction-dominoes',
      title: 'A row of dominoes labelled P(1), P(2), P(3) and so on, with the first one falling onto the second',
      desc: 'A row of upright dominoes on a floor, labelled P(1), P(2), P(3), then dots, then P(k) and P(k+1). The first domino, P(1), is tipping towards P(2), and above it is written: Basis: P(1) is true. A curved arrow goes from P(k) to P(k+1), and above it is written: Step: P(k) makes P(k+1) true.',
    });
  },
  'induction-no-basis': () => {
    const p = blank(540, 325);
    drawRow(p, { firstTips: false });
    for (let from = 0; from < ROW.length - 1; from += 1) stepArrow(p, from, from + 1);
    const { x } = ROW[0];
    // a cross on the first domino: its statement is false
    const middle = FLOOR - DOMINO.height / 2;
    p.raw(`<path class="tangent" fill="none" d="M${x - 24} ${middle - 24} L${x + 24} ${middle + 24} M${x - 24} ${middle + 24} L${x + 24} ${middle - 24}"/>`);
    p.note(10, 62, 'P(1) is false');
    p.note(375, 62, 'every step works', { anchor: 'middle' });
    p.note(270, 312, 'nothing starts the chain', { anchor: 'middle' });
    return p.svg({
      id: 'induction-no-basis',
      title: 'The same row of dominoes with every one still standing, because the first one does not fall',
      desc: 'A row of upright dominoes labelled P(1), P(2), P(3), then dots, then P(k) and P(k+1). A curved arrow goes from each one to the next, and above them is written: every step works. The first domino has a cross on it, and above it is written: P(1) is false. No domino is falling. Under the row is written: nothing starts the chain.',
    });
  },
};
