// Figures for logic-language: "if P then Q" drawn as one set of cases (P) inside another (Q).
import { frame, text, dot, ring, rect } from '../../alevel/term-figures/draw.mjs';

const wrap = (body, caption) => `<figure class="figure-lg">${body}<figcaption>${caption}</figcaption></figure>`;
const TINT = 'var(--tint,#e4eefb)';

/** The two rings, outer "then" set and inner "if" set, in a 320 by 250 picture. */
const rings = (innerName, outerName) => ring(160, 132, 112, { fill: 'none' }) + ring(160, 162, 72, { fill: TINT })
  + text(160, 48, outerName, { cls: 'small' }) + text(160, 132, innerName[0], { cls: 'small' }) + text(160, 158, innerName[1], { cls: 'small' });

function threeKinds() {
  const body = rings(['multiple', 'of 6'], 'even')
    + dot(140, 196) + text(158, 204, '12', { anchor: 'start' })
    + dot(68, 130) + text(68, 160, '4')
    + dot(288, 208) + text(288, 238, '7');
  const svg = frame('fig-logic-rings', 'The multiples of 6 drawn as a ring inside the ring of even numbers',
    'A large ring holds the even numbers and a smaller ring inside it holds the multiples of 6. The number 12 is inside the small ring, 4 is in the large ring only and 7 is outside both.',
    body, { width: 320, height: 250 });
  return wrap(`<div style="max-width:420px;margin:0 auto">${svg}</div>`,
    'There is nowhere to put a case with the “if” part true and the “then” part false: that would be inside the small ring and outside the large one.');
}

const small = (number, id, title, desc, shapes, caption) => `<div style="flex:0 1 250px;max-width:340px">${frame(id, title, desc,
  text(16, 30, String(number), { cls: 'big' }) + text(160, 16, 'digit sum a multiple of 3', { cls: 'small' }) + `<g transform="translate(0,16)">${rings(['multiple', 'of 9'], '')}${shapes}</g>`, { width: 320, height: 266 })}<p style="margin:4px 0 0;color:var(--ink)">${caption}</p></div>`;

function fourDeductions() {
  const first = small(1, 'fig-logic-deduce-1', 'A multiple of 9 inside the inner ring',
    'A dot for 7209 sits in the inner ring, so it is inside the outer ring too.',
    dot(160, 184) + text(160, 218, '7209'), 'Known to be a multiple of 9: it is inside both rings.');
  const second = small(2, 'fig-logic-deduce-2', 'A number outside the outer ring',
    'A dot for 5312 sits outside both rings.',
    dot(284, 214) + text(284, 242, '5312'), 'Known to be outside the outer ring: it cannot be in the inner one.');
  const third = small(3, 'fig-logic-deduce-3', 'A number in the outer ring, with two possible places',
    'Two question marks show the places 21 could be, going only by its digit sum: inside the inner ring, or in the outer ring only.',
    text(160, 206, '?', { cls: 'big' }) + text(70, 140, '?', { cls: 'big' }), 'Known only to be in the outer ring: in the inner one or not? Both places are open.');
  const fourth = small(4, 'fig-logic-deduce-4', 'A number outside the inner ring, with two possible places',
    'Two question marks show the places 30 could be, going only by the fact that it is not a multiple of 9: in the outer ring only, or outside both rings.',
    text(70, 140, '?', { cls: 'big' }) + text(290, 222, '?', { cls: 'big' }), 'Known only to be outside the inner ring: in the outer one or not? Both places are open.');
  return wrap(`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px">${first}${second}${third}${fourth}</div>`,
    'Pictures 1 and 2 leave one answer. Pictures 3 and 4 leave two, so nothing follows.');
}

/** The four cards of the Push it question, showing only what is on the table. */
function fourCards() {
  const faces = [
    { shows: '8' }, { shows: '3' },
    { shows: 'red', fill: 'var(--t-oops)' }, { shows: 'blue', fill: 'var(--t-al-vectors)' },
  ];
  let body = '';
  faces.forEach(({ shows, fill }, index) => {
    const x = 20 + index * 125;
    body += rect(x, 14, 105, 150, { fill, rx: 12 }) + text(x + 52.5, 99, shows, { cls: 'big' });
  });
  return `<figure class="figure qfig">${frame('fig-logic-cards', 'Four cards on a table', 'The four cards show 8, 3, red and blue.', body, { height: 180 })}</figure>`;
}

export const FIGURES = {
  'logic-language-cards': fourCards,
  'logic-language-rings': threeKinds,
  'logic-language-deductions': fourDeductions,
};
