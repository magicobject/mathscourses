// More pictures for proof glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/proof.mjs. Venn diagrams, number lines and dot patterns are drawn with draw.mjs and numberLine().
import { numberLine } from '../figure-lib.mjs';
import { frame, text, ring, rect, seg, dot, TINT, SOLID, CLS } from './draw.mjs';

const line = (id, title, desc, o) => numberLine({ width: 520, height: 150, id: `tf-${id}`, title, desc, ...o }).replace('class="graph-svg"', `class="${CLS}"`);

/** A circle A inside a circle B: used for "implies", "sufficient" and "necessary". */
function nested(id, title, desc, { inner, outer, note, noteSize = '' }) {
  const body = rect(10, 10, 500, 340, { rx: 10 })
    + ring(260, 160, 128, { fill: 'none' })
    + ring(260, 186, 92, { cls: 'curve', fill: TINT })
    + text(260, 62, outer, { cls: 'alt' })
    + text(260, 208, inner)
    + text(260, 334, note, { cls: noteSize });
  return frame(id, title, desc, body);
}

/** Rows of dots for the first few square numbers. */
function squares() {
  let body = '';
  const sizes = [1, 2, 3, 4];
  const gap = 24;
  let x0 = 22;
  for (const n of sizes) {
    const side = (n - 1) * gap;
    const y0 = 40 + (3 * gap - side);
    for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) body += dot(x0 + c * gap, y0 + r * gap, 8);
    body += text(x0 + side / 2, 196, `${n}^2`, { cls: 'alt' }) + text(x0 + side / 2, 236, `= ${n * n}`);
    x0 += side + 62;
  }
  return frame('square-number', 'Square numbers as squares of dots', 'Four squares of dots side by side: a square of 1 dot, then 2 by 2, then 3 by 3, then 4 by 4. Each is labelled with its side squared, and the number of dots in it is written underneath. The numbers of dots are the square numbers.', body, { height: 270 });
}

/** The factor tree of 60: composite numbers in boxes, primes in filled rings. */
function factorTree() {
  const node = (x, y, n, prime) => (prime
    ? `${ring(x, y, 28, { cls: 'curve', fill: TINT })}${text(x, y + 8, n, { cls: 'alt' })}`
    : `${rect(x - 30, y - 26, 60, 52, { rx: 8 })}${text(x, y + 8, n)}`);
  const join = (x1, y1, x2, y2) => seg(x1, y1 + 28, x2, y2 - 28);
  const body = join(260, 52, 150, 150) + join(260, 52, 370, 150)
    + join(150, 150, 90, 250) + join(150, 150, 210, 250)
    + join(370, 150, 330, 250) + join(370, 150, 410, 250)
    + node(260, 52, 60, false) + node(150, 150, 6, false) + node(370, 150, 10, false)
    + node(90, 250, 2, true) + node(210, 250, 3, true) + node(330, 250, 2, true) + node(410, 250, 5, true)
    + text(260, 332, '60 = 2 \u00d7 2 \u00d7 3 \u00d7 5');
  return frame('prime-factor', 'A factor tree of 60', 'A tree that splits 60 into 6 and 10, then 6 into 2 and 3, and 10 into 2 and 5. The numbers that cannot be split any further are drawn in rings: 2, 3, 2 and 5. These are the prime factors, and 60 equals 2 times 2 times 3 times 5.', body);
}

/** Two bars of equal length: 6 parts of 8 and 3 parts of 4. */
function fractionBars() {
  const bar = (y, parts, shaded) => Array.from({ length: parts }, (_, k) => rect(40 + (k * 440) / parts, y, 440 / parts, 70, { rx: 0, fill: k < shaded ? SOLID : '' })).join('');
  const body = bar(40, 8, 6) + text(260, 150, '6/8', { cls: 'big alt' })
    + bar(190, 4, 3) + text(260, 300, '3/4', { cls: 'big alt' })
    + text(260, 340, 'the same amount, in lowest terms');
  return frame('lowest-terms', 'A fraction in lowest terms', 'Two bars of the same length. The top bar is cut into 8 equal parts with 6 shaded. The bottom bar is cut into 4 equal parts with 3 shaded. The shaded part is the same length in both: 6 eighths is the same as 3 quarters, and 3 over 4 is the one in lowest terms.', body, { height: 360 });
}

/** A rectangle for everything, with a circle for a statement and the outside for its negation. */
function negationFigure() {
  const body = rect(10, 10, 500, 340, { rx: 10 })
    + ring(260, 160, 100, { cls: 'curve', fill: TINT })
    + text(260, 152, 'n is even', { cls: 'alt' }) + text(260, 188, 'the statement', { cls: 'small' })
    + text(96, 90, 'n is not even', { anchor: 'middle' }) + text(86, 124, 'the negation', { cls: 'small' })
    + text(260, 322, 'every integer n is in one place or the other', { cls: 'small' });
  return frame('negation', 'A statement and its negation', 'A large rectangle holding every integer. A circle inside it holds the integers for which the statement n is even is true. Everything outside the circle, labelled n is not even, is the negation. Each integer is in exactly one of the two places.', body);
}

export const FIGS = {
  implies: nested('implies', 'A implies B as a Venn diagram', 'A large circle labelled B with a smaller circle labelled A entirely inside it. Everything in A is also in B, so if A is true then B is true.', { inner: 'A', outer: 'B', note: 'inside A means inside B' }),
  sufficient: nested('sufficient', 'Sufficient: being in the small circle is enough', 'A large circle labelled even numbers with a smaller circle labelled multiple of 4 entirely inside it. A number in the small circle is certain to be in the large one, so being a multiple of 4 is enough to be even.', { inner: 'multiple of 4', outer: 'even', note: 'in here is enough to be in there' }),
  necessary: nested('necessary', 'Necessary: you must be in the large circle', 'A large circle labelled even numbers with a smaller circle labelled multiple of 4 entirely inside it. No number can be in the small circle without also being in the large one, so being even is a must for being a multiple of 4.', { inner: 'multiple of 4', outer: 'even', note: 'to be in here you must be in there' }),
  'necessary-and-sufficient': (() => {
    const body = rect(10, 10, 500, 340, { rx: 10 })
      + ring(260, 175, 140, { fill: TINT, cls: 'curve' }) + ring(260, 175, 120, { cls: 'curve-b' })
      + text(260, 160, 'multiple of 5', { cls: 'alt' }) + text(260, 200, 'last digit 0 or 5')
      + text(260, 338, 'each is true exactly when the other is');
    return frame('necessary-and-sufficient', 'Necessary and sufficient: the same set', 'Two circles drawn on top of each other, one solid and one dashed, one labelled multiple of 5 and the other labelled last digit 0 or 5. The two circles hold exactly the same numbers, so each condition is true exactly when the other is.', body);
  })(),
  'empty-set': (() => {
    const body = rect(10, 10, 500, 340, { rx: 10 }) + ring(260, 165, 100, { fill: 'none', dash: '10 8' })
      + text(260, 195, '\u2205', { cls: 'alt', size: 80 }) + text(260, 290, 'no elements inside', {}) + text(260, 330, '{x: x > 3 and x < 2}', { cls: 'small' });
    return frame('empty-set', 'The empty set', 'A large rectangle holding all the numbers, with a dashed circle in it that holds nothing. The circle is marked with the empty set sign. The set of numbers that are both greater than 3 and less than 2 is like this: no number belongs to it.', body);
  })(),
  multiple: line('multiple', 'Multiples of 3 on a number line', 'A number line from 0 to 24 with a tick every 3. Filled circles mark the multiples of 3: 3, 6, 9, 12, 15, 18, 21 and 24, each one 3 further on than the last.', { min: 0, max: 24, step: 3, marks: [3, 6, 9, 12, 15, 18, 21, 24].map((at) => ({ at })) }),
  'square-number': squares(),
  'prime-factor': factorTree(),
  integer: line('integer', 'Integers and a number that is not one', 'A number line from -3 to 3 with a filled circle on each whole number: -3, -2, -1, 0, 1, 2 and 3. An open circle at 2.5 sits between two of them and is not an integer.', { min: -3, max: 3, step: 1, marks: [-3, -2, -1, 0, 1, 2, 3].map((at) => ({ at })).concat([{ at: 2.5, open: true, label: '2.5' }]) }),
  'rational-number': line('rational-number', 'Rational numbers on a number line', 'A number line from -1 to 2 with three filled circles at 1 over 3, 3 over 4 and 5 over 3. Each marked number is one integer divided by another integer.', { min: -1, max: 2, step: 1, marks: [{ at: 1 / 3, label: '1/3' }, { at: 0.75, label: '3/4' }, { at: 5 / 3, label: '5/3' }] }),
  'lowest-terms': fractionBars(),
  negation: negationFigure(),
};

