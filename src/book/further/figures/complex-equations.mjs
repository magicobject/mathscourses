// Figures for the Polynomial equations with complex roots topic page (src/pages/courses/further-pure/complex-equations.html).
// Each is an Argand diagram drawn from the cubic it shows: the roots are worked out from the coefficients, so a picture cannot
// disagree with the working.
import { argand } from '../figure-lib.mjs';

const MINUS = String.fromCodePoint(0x2212);

/** The cubic of the first worked example of lesson 3, z^3 - 4z^2 + 9z - 10 = 0, and the root the example gives, 1 + 2i. */
export const CUBIC = Object.freeze({ coefficients: Object.freeze([1, -4, 9, -10]), givenRoot: Object.freeze([1, 2]) });

/** The three roots of a real cubic with the given non-real root u + vi: that root, its conjugate, and the real root (the roots add to -b/a). */
export function cubicRoots({ coefficients: [a, b], givenRoot: [u, v] }) {
  return [[u, v], [u, -v], [-b / a - 2 * u, 0]];
}

export const FIGURES = {
  // ---- lesson 3: a conjugate pair is a reflection, and the third root is on the real axis (after the worked example, which gives all three) ----
  'complex-equations-cubic-roots': () => {
    const [root, conjugate, realRoot] = cubicRoots(CUBIC);
    // the number 1 on the real axis is left out: the dashed join runs through it
    const diagram = argand({ re: [-1, 4], im: [-3, 3.4], width: 500, hideTicks: { re: [root[0]] } });
    diagram.segment(root, conjugate);
    diagram.point(...root, { label: `${root[0]} + ${root[1]}i`, dx: 14, dy: -8 });
    diagram.point(...conjugate, { label: `${conjugate[0]} ${MINUS} ${-conjugate[1]}i`, dx: 14, dy: 24 });
    diagram.point(...realRoot, { label: `${realRoot[0]}`, dx: 8, dy: -20 });
    return diagram.svg({
      id: 'complex-equations-cubic-roots',
      title: 'The three roots of z cubed minus 4 z squared plus 9 z minus 10 on an Argand diagram',
      desc: 'Axes marked Re and Im with the same scale on both. Three points are marked: 1 plus 2i above the real axis, 1 minus 2i the same distance below it, joined to it by a dashed line that crosses the real axis at right angles, and 2 on the real axis.',
    });
  },
};
