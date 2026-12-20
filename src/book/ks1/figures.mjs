// Pictures for KS1 mission pages, drawn from data so a picture can never disagree with its question
// (docs/ks1-plan.md section 10). `desc` gives the counts a blind child needs and never the answer to a question:
// a picture that is the question's own count says how many, a picture that is the answer is not used in a question.
// Page tokens (used in a mission's page.html):  {ten-frame:N}  {objects:KIND:N}  {objects:KIND:N:hide}
// KIND is apple, star, bird or counter. `hide` gives a desc that does not say how many (for "How many?" questions).

import { tenFrameSvg } from './preview/figures.mjs';
export { tenFrameSvg };

export const OBJECT_KINDS = {
  apple: { one: 'apple', many: 'apples' },
  star: { one: 'star', many: 'stars' },
  bird: { one: 'bird', many: 'birds' },
  counter: { one: 'counter', many: 'counters' },
};

const CELL = 56;
const PER_ROW = 5;

function shape(kind, cx, cy) {
  if (kind === 'apple') return `<circle class="ks1-obj ks1-obj-apple" cx="${cx}" cy="${cy + 3}" r="19"/><path class="ks1-obj-stem" d="M${cx} ${cy - 14} q2 -9 8 -11" fill="none"/><ellipse class="ks1-obj-leaf" cx="${cx + 9}" cy="${cy - 20}" rx="7" ry="3.5"/>`;
  if (kind === 'star') return `<polygon class="ks1-obj ks1-obj-star" points="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 === 0 ? 23 : 10; const a = (-90 + i * 36) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}"/>`;
  if (kind === 'bird') return `<ellipse class="ks1-obj ks1-obj-bird" cx="${cx}" cy="${cy + 3}" rx="19" ry="14"/><circle class="ks1-obj-bird-head" cx="${cx + 14}" cy="${cy - 8}" r="9"/><polygon class="ks1-obj-beak" points="${cx + 22},${cy - 9} ${cx + 31},${cy - 6} ${cx + 22},${cy - 4}"/><circle class="ks1-obj-eye" cx="${cx + 16}" cy="${cy - 10}" r="2"/>`;
  return `<circle class="ks1-obj ks1-obj-counter" cx="${cx}" cy="${cy}" r="19"/>`;
}

/** `count` objects of one kind, five to a row (so the child can see 5 and a bit), as a titled, described picture. */
export function objectsSvg(kind, count, id, { hideCount = false } = {}) {
  if (!OBJECT_KINDS[kind]) throw new Error(`objects: unknown kind "${kind}"`);
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error(`objects: count must be 0 to 20, got ${count}`);
  const rows = Math.max(1, Math.ceil(count / PER_ROW));
  const parts = [];
  for (let i = 0; i < count; i += 1) parts.push(shape(kind, 6 + (i % PER_ROW) * CELL + CELL / 2, 6 + Math.floor(i / PER_ROW) * CELL + CELL / 2));
  const names = OBJECT_KINDS[kind];
  const title = hideCount ? `Some ${names.many}` : `${count} ${count === 1 ? names.one : names.many}`;
  const desc = hideCount
    ? `Some ${names.many} in rows of five. Count them.`
    : `${count} ${count === 1 ? names.one : names.many}, in rows of five${count > 5 ? `. ${rows - 1} full ${rows - 1 === 1 ? 'row' : 'rows'}${count % 5 ? ` and ${count % 5} more` : ''}` : ''}.`;
  return `<svg class="ks1-figure ks1-objects" viewBox="0 0 ${PER_ROW * CELL + 12} ${rows * CELL + 12}" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">${title}</title><desc id="${id}-desc">${desc}</desc>${parts.join('')}</svg>`;
}

/** Replaces the figure tokens in a page's source. `prefix` keeps the ids unique on the page. */
export function expandFigures(html, prefix) {
  let n = 0;
  return html
    .replace(/\{ten-frame:(\d+)\}/g, (_, count) => { n += 1; return tenFrameSvg(Number(count), `${prefix}-f${n}`); })
    .replace(/\{objects:([a-z]+):(\d+)(:hide)?\}/g, (_, kind, count, hide) => { n += 1; return objectsSvg(kind, Number(count), `${prefix}-f${n}`, { hideCount: Boolean(hide) }); });
}
