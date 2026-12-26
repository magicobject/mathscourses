// Figures for the de Moivre's theorem topic page (src/pages/courses/further-pure/de-moivre.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

/** Superscript digits, written from their character codes so this file stays plain ASCII. */
const SUPERSCRIPT = { 2: String.fromCharCode(0x00b2), 3: String.fromCharCode(0x00b3), 4: String.fromCharCode(0x2074) };

const PI_SIGN = String.fromCodePoint(0x3c0);

/** The first worked example of lesson 1: z = cos(pi/12) + i sin(pi/12), and its powers up to z^6. */
export const UNIT_STEPS = Object.freeze({ angle: Math.PI / 12, powers: 6 });

/** A part of a computed number, rounded so that the figure's data attributes read 0 and not 6e-17. */
const tidy = (value) => Math.round(value * 1000) / 1000 + 0;

export const FIGURES = {
  // ---- lesson 2: the powers of 1 + i spiral outwards (the lesson gives the numbers, so the description does too) ----
  'de-moivre-powers': () => {
    const diagram = argand({ re: [-5, 2], im: [-1, 4] });
    diagram.vector(1, 1, { label: 'z', side: -1 });
    diagram.vector(0, 2, { label: `z${SUPERSCRIPT[2]}`, side: 1 });
    diagram.vector(-2, 2, { label: `z${SUPERSCRIPT[3]}`, side: 1 });
    diagram.vector(-4, 0, { label: `z${SUPERSCRIPT[4]}`, side: 1 });
    return diagram.svg({
      id: 'de-moivre-powers',
      title: 'The number 1 plus i and its powers up to the fourth, drawn as arrows from the origin',
      desc: 'Axes marked Re and Im with the same scale on both. Four arrows start at the origin. The arrow z goes to the point 1 plus i, at an angle of pi over 4 to the positive real axis. The arrow z squared goes straight up the imaginary axis to 2i. The arrow z cubed goes to the point minus 2 plus 2i. The arrow z to the fourth lies along the negative real axis to the point minus 4. Each arrow is root 2 times as long as the one before and is turned a further pi over 4 anticlockwise.',
    });
  },

  // ---- lesson 1: on the unit circle, the power z^n is n equal steps round (after the first worked example, which gives the numbers) ----
  'de-moivre-unit-powers': () => {
    // only the first quarter of the circle: every point is in it, and the steps are three times as large as on a whole circle
    const diagram = argand({ re: [-0.25, 1.4], im: [-0.25, 1.4], width: 500, hideTicks: { re: [1], im: [1] } });
    const { angle, powers } = UNIT_STEPS;
    diagram.arc(1, 0, powers * angle);
    // the number 1 is written just past the point where the arc starts, so that the arc does not run through it
    diagram.text(1, 0, '1', { dx: 10, dy: 40, anchor: 'start' });
    for (let n = 1; n <= powers; n += 1) {
      const at = [Math.cos(n * angle), Math.sin(n * angle)].map(tidy);
      diagram.segment([0, 0], at, { cls: 'guide' });
      // a short stroke across the circle half way along each step: the steps are equal
      const middle = (n - 0.5) * angle;
      diagram.segment([0.95 * Math.cos(middle), 0.95 * Math.sin(middle)], [1.05 * Math.cos(middle), 1.05 * Math.sin(middle)], { cls: 'line' });
    }
    for (let n = 1; n <= powers; n += 1) {
      const turned = n * angle;
      const at = [Math.cos(turned), Math.sin(turned)].map(tidy);
      diagram.point(...at);
      diagram.text(1.17 * Math.cos(turned), 1.17 * Math.sin(turned), n === 1 ? 'z' : `z^${n}`, { dy: 8, dx: n === powers ? -30 : 0 });
    }
    diagram.text(0.9, 1.3, `each step: ${PI_SIGN}/12`, { anchor: 'start', dx: -70 });
    return diagram.svg({
      id: 'de-moivre-unit-powers',
      title: 'The powers of z up to the sixth, equally spaced on a quarter of the circle of radius 1',
      desc: 'Axes marked Re and Im with the same scale on both, and the quarter of the circle of radius 1 between the positive real axis and the positive imaginary axis. Six points on it are labelled z to z to the sixth, at angles pi over 12, 2 pi over 12 and so on up to 6 pi over 12. A dashed line joins each to the origin and a short stroke across the circle marks each equal step of pi over 12. The point z to the sixth is i.',
    });
  },

  // ---- question: no answer in the title or description ----
  'de-moivre-find-power': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-2, 2, { label: 'z', dx: -12, anchor: 'end' });
    return diagram.svg({
      id: 'de-moivre-find-power',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-4, 4], [-4, 4])} One point is marked and labelled z, at the point (-2, 2).`,
    });
  },
};
