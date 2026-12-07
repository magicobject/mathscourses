// Figures for the de Moivre's theorem topic page (src/pages/courses/further-pure/de-moivre.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

/** Superscript digits, written from their character codes so this file stays plain ASCII. */
const SUPERSCRIPT = { 2: String.fromCharCode(0x00b2), 3: String.fromCharCode(0x00b3), 4: String.fromCharCode(0x2074) };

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
