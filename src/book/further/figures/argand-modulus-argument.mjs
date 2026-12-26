// Figures for the Argand diagram and modulus-argument form topic page (src/pages/courses/further-pure/argand-modulus-argument.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

/** Greek letters and the root sign for the figure labels, written as code points so this file stays plain ASCII. */
const THETA = String.fromCodePoint(0x3b8);
const PHI = String.fromCodePoint(0x3c6);
const PI_SIGN = String.fromCodePoint(0x3c0);
const ROOT = String.fromCodePoint(0x221a);

// ---- the four-quarter picture: four small Argand diagrams, each placed where its quarter lies in the plane ----

/** The worked-example number of each quarter, with the rule that gives its argument from the acute angle. */
export const QUARTERS = Object.freeze([
  { quarter: 2, name: 'second quarter', re: -Math.sqrt(3), im: 1, z: `\u2212${ROOT}3 + i`, rule: `${THETA} = ${PI_SIGN} \u2212 ${PHI}`, column: 0, row: 0 },
  { quarter: 1, name: 'first quarter', re: 1, im: 1, z: '1 + i', rule: `${THETA} = ${PHI}`, column: 1, row: 0 },
  { quarter: 3, name: 'third quarter', re: -2, im: -2, z: '\u22122 \u2212 2i', rule: `${THETA} = ${PHI} \u2212 ${PI_SIGN}`, column: 0, row: 1 },
  { quarter: 4, name: 'fourth quarter', re: 5, im: -5, z: '5 \u2212 5i', rule: `${THETA} = \u2212${PHI}`, column: 1, row: 1 },
]);

/** Sizes in SVG units. The arrow has the same length in every panel, so each panel has its own scale (the same on both its axes). */
const PANEL = Object.freeze({ width: 300, height: 360, originY: 190, axis: 128, arrow: 112, phiRadius: 36, thetaRadius: 60, thetaRadiusNarrow: 84 });

const fixed = (value) => (Math.round(value * 100) / 100).toString();

/** The pixel point `radius` units from `origin` in the direction `angle` (radians, anticlockwise from the positive real axis). */
const polarPixel = ([originX, originY], radius, angle) => [originX + radius * Math.cos(angle), originY - radius * Math.sin(angle)];
const pointText = (point) => point.map(fixed).join(' ');

/** The arc about `origin` from angle `from` to angle `to`, turning anticlockwise when `to` is the larger (less than a half turn). */
const arcPath = (origin, radius, from, to, className) => `<path class="${className}" d="M${pointText(polarPixel(origin, radius, from))} A${radius} ${radius} 0 0 ${to > from ? 0 : 1} ${pointText(polarPixel(origin, radius, to))}"/>`;

/** A filled arrowhead with its tip at `tip`, pointing in the pixel direction (dx, dy), of length `length`. */
const arrowHead = ([tipX, tipY], [dx, dy], length, attributes) => {
  const size = Math.hypot(dx, dy);
  const [ux, uy] = [dx / size, dy / size];
  const [baseX, baseY] = [tipX - length * ux, tipY - length * uy];
  const half = length * 0.45;
  return `<polygon ${attributes} points="${fixed(tipX)},${fixed(tipY)} ${fixed(baseX - half * uy)},${fixed(baseY + half * ux)} ${fixed(baseX + half * uy)},${fixed(baseY - half * ux)}"/>`;
};

const textAt = ([x, y], text, { anchor = 'middle', cls = '' } = {}) => `<text class="svg-t${cls ? ` ${cls}` : ''}" x="${fixed(x)}" y="${fixed(y)}" text-anchor="${anchor}">${text}</text>`;

/** One panel: axes, the arrow z, the acute angle phi against the nearer half of the real axis, and the argument theta turned from the positive real axis. */
function quarterPanel({ quarter, name, re, im, z, rule, column, row }) {
  const origin = [column * PANEL.width + PANEL.width / 2, row * PANEL.height + PANEL.originY];
  const [x, y] = origin;
  const theta = Math.atan2(im, re);
  const nearerAxis = re > 0 ? 0 : Math.sign(im) * Math.PI;
  const phi = Math.abs(theta - nearerAxis);
  let out = `<g class="quarter-panel" data-quarter="${quarter}" data-z="${re},${im}" data-origin="${x},${y}">`;
  out += textAt([x, row * PANEL.height + 30], name, { cls: 'alt' });
  out += `<line class="axis" x1="${x - PANEL.axis}" y1="${y}" x2="${x + PANEL.axis}" y2="${y}"/><line class="axis" x1="${x}" y1="${y + PANEL.axis - 8}" x2="${x}" y2="${y - PANEL.axis + 8}"/>`;
  out += arrowHead([x + PANEL.axis + 8, y], [1, 0], 14, 'class="arrowhead"') + arrowHead([x, y - PANEL.axis], [0, -1], 14, 'class="arrowhead"');
  // "Re" and "Im" sit on the side of their axis away from the arrow
  out += textAt([x + PANEL.axis + 6, im > 0 ? y + 30 : y - 14], 'Re', { anchor: 'end', cls: 'alt' });
  out += textAt([x + (re > 0 ? -12 : 12), y - PANEL.axis + 18], 'Im', { anchor: re > 0 ? 'end' : 'start', cls: 'alt' });
  const tip = polarPixel(origin, PANEL.arrow, theta);
  out += `<line class="curve" x1="${x}" y1="${y}" x2="${pointText(polarPixel(origin, PANEL.arrow - 16, theta)).replace(' ', '" y2="')}"/>`;
  out += arrowHead(tip, [tip[0] - x, tip[1] - y], 22, 'class="z-head" style="fill:var(--strand,var(--navy))"');
  // the number is centred on the tip, held clear of the sides of the panel
  out += textAt([Math.min(Math.max(tip[0], x - PANEL.width / 2 + 68), x + PANEL.width / 2 - 68), tip[1] + (im > 0 ? -16 : 34)], z);
  // phi turns from the nearer half of the real axis to the arrow
  out += `<g class="angle-phi">${arcPath(origin, PANEL.phiRadius, nearerAxis, theta, 'curve')}`;
  const phiLabel = polarPixel(origin, PANEL.phiRadius + (phi < 0.6 ? 46 : 22), (nearerAxis + theta) / 2);
  out += `${textAt([phiLabel[0], phiLabel[1] + 9], PHI)}</g>`;
  // theta turns from the positive real axis to the arrow; the arrowhead shows which way
  const turning = Math.sign(theta);
  // in the first and fourth quarters theta covers the same angle as phi, so its arc is drawn further out
  const thetaRadius = Math.abs(theta) < Math.PI / 2 ? PANEL.thetaRadiusNarrow : PANEL.thetaRadius;
  const end = polarPixel(origin, thetaRadius, theta);
  out += `<g class="angle-theta">${arcPath(origin, thetaRadius, 0, theta - (turning * 12) / thetaRadius, 'curve-b')}`;
  out += arrowHead(end, [-Math.sin(theta) * turning, -Math.cos(theta) * turning], 16, 'class="arrowhead"');
  const thetaLabelAngle = Math.abs(theta) > Math.PI / 2 ? theta * 0.4 : theta / 2;
  const thetaLabel = polarPixel(origin, thetaRadius + 24, thetaLabelAngle);
  out += `${textAt([thetaLabel[0], thetaLabel[1] + 9], THETA)}</g>`;
  out += textAt([x, row * PANEL.height + 350], rule);
  if (!(phi > 0 && phi < Math.PI / 2)) throw new Error(`quarterPanel: ${z} has no acute angle`);
  return `${out}</g>`;
}

/** The 2 by 2 picture: the panels sit where their quarters lie, second and first above, third and fourth below. */
function fourQuarters({ id, title, desc }) {
  const width = 2 * PANEL.width;
  const height = 2 * PANEL.height;
  const dividers = `<line class="grid" x1="${PANEL.width}" y1="0" x2="${PANEL.width}" y2="${height}"/><line class="grid" x1="0" y1="${PANEL.height}" x2="${width}" y2="${PANEL.height}"/>`;
  return `<svg class="graph-svg argand" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${dividers}${QUARTERS.map(quarterPanel).join('')}</svg>`;
}

export const FIGURES = {
  // ---- lesson 1: the modulus is the length of the arrow (the worked example gives the numbers, so the description does too) ----
  'argand-modulus-argument-length': () => {
    const diagram = argand({ re: [-1, 5], im: [-1, 5] });
    diagram.vector(3, 4, { label: 'z', side: -1 });
    diagram.vector(3, 0, { label: '3', side: -1 });
    diagram.vector(0, 4, { from: [3, 0], label: '4' });
    return diagram.svg({
      id: 'argand-modulus-argument-length',
      title: 'The complex number z = 3 + 4i drawn as an arrow from the origin, with a right-angled triangle under it',
      desc: 'Axes marked Re and Im with the same scale on both. An arrow from the origin to the point 3 across and 4 up is labelled z. Under it, a horizontal arrow of length 3 along the real axis and a vertical arrow of length 4 form a right-angled triangle, and the arrow z is its longest side.',
    });
  },

  // ---- lesson 2: a sum is the diagonal of a parallelogram ----
  'argand-modulus-argument-sum': () => {
    const diagram = argand({ re: [-1, 5], im: [-1, 4] });
    diagram.vector(3, 1, { label: 'z', side: -1 });
    diagram.vector(1, 2, { label: 'w' });
    diagram.vector(1, 2, { from: [3, 1] });
    diagram.vector(3, 1, { from: [1, 2] });
    diagram.vector(4, 3, { label: 'z+w', side: -1 });
    return diagram.svg({
      id: 'argand-modulus-argument-sum',
      title: 'The sum of z = 3 + i and w = 1 + 2i drawn as the diagonal of a parallelogram',
      desc: 'Axes marked Re and Im with the same scale on both. Arrows from the origin show z, 3 across and 1 up, and w, 1 across and 2 up. Copies of each arrow, started at the tip of the other, complete a parallelogram. The arrow from the origin to the far corner, 4 across and 3 up, is z + w.',
    });
  },

  // ---- lesson 3: the four quarters, with the worked-example numbers (the worked examples give them, so the description does too) ----
  'argand-modulus-argument-quarters': () => fourQuarters({
    id: 'argand-modulus-argument-quarters',
    title: 'Four small Argand diagrams, one for each quarter, showing how the argument is made from the acute angle',
    desc: 'Four panels, each placed where its quarter lies in the plane: second quarter top left, first quarter top right, third quarter bottom left, fourth quarter bottom right. Each panel has axes marked Re and Im and one arrow from the origin: minus root 3 + i, 1 + i, minus 2 minus 2i and 5 minus 5i. A solid arc marked phi is the acute angle between the arrow and the nearer half of the real axis. A dashed arc marked theta, with an arrowhead, turns from the positive real axis to the arrow: anticlockwise above the real axis and clockwise below it. The rule under each panel is: theta = pi minus phi in the second quarter, theta = phi in the first, theta = phi minus pi in the third and theta = minus phi in the fourth.',
  }),

  // ---- questions: no answers in the title or description ----
  'argand-modulus-argument-find-modulus': () => {
    const diagram = argand({ re: [-5, 3], im: [-1, 4] });
    diagram.point(-4, 3, { label: 'z', dx: 12, dy: -12 });
    return diagram.svg({
      id: 'argand-modulus-argument-find-modulus',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-5, 3], [-1, 4])} One point is marked and labelled z.`,
    });
  },

  'argand-modulus-argument-find-argument': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-3, -3, { label: 'z', dx: -12, dy: 26, anchor: 'end' });
    return diagram.svg({
      id: 'argand-modulus-argument-find-argument',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-4, 4], [-4, 4])} One point is marked and labelled z.`,
    });
  },

  'argand-modulus-argument-choose-argument': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(1, 1, { label: 'A' });
    diagram.point(-2, 2, { label: 'B', dx: -12, anchor: 'end' });
    diagram.point(-3, -3, { label: 'C', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(2, -2, { label: 'D', dy: 26 });
    return diagram.svg({
      id: 'argand-modulus-argument-choose-argument',
      title: 'An Argand diagram with four points labelled A, B, C and D',
      desc: `${axesDescription([-4, 4], [-4, 4])} Four points are marked and labelled A, B, C and D, one in each quarter of the plane.`,
    });
  },

  'argand-modulus-argument-choose-sum': () => {
    const diagram = argand({ re: [-6, 6], im: [-5, 5] });
    diagram.point(2, 3, { label: 'z' });
    diagram.point(-3, 1, { label: 'w', dx: -12, anchor: 'end' });
    diagram.point(-1, 4, { label: 'A', dx: -12, anchor: 'end' });
    diagram.point(5, 2, { label: 'B' });
    diagram.point(-5, -2, { label: 'C', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(1, -4, { label: 'D', dy: 26 });
    return diagram.svg({
      id: 'argand-modulus-argument-choose-sum',
      title: 'An Argand diagram with two points labelled z and w and four more labelled A, B, C and D',
      desc: `${axesDescription([-6, 6], [-5, 5])} Two points are marked and labelled z and w. Four more points are marked and labelled A, B, C and D.`,
    });
  },
};
