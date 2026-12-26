import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Vectors in three dimensions page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (vectors added, scaled and measured; a missing part
//     found by scanning; an angle found from a dot product, which the page never uses), and every wrong-answer value is
//     recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the numbers, never from the wording of the option;
//   - every blank in a "Now you finish it" box is recomputed;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every general rule the page states is pinned with the maths behind it (brute force over many vectors);
//   - every figure is read back from its SVG: every arrow, guide, edge and point is where the numbers say (using the
//     drawing rule: y to the right, z up, x down and to the left at 0.6 of its length), every label sits nearest its own
//     item and clear of every line, labels keep 4px apart, and the descriptions state every given coordinate.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'vectors-3d.html'), 'utf8');

type V = number[];
const add = (a: V, b: V): V => a.map((x, i) => x + b[i]);
const sub = (a: V, b: V): V => a.map((x, i) => x - b[i]);
const mul = (k: number, a: V): V => a.map((x) => k * x);
const mag = (a: V) => Math.sqrt(a.reduce((s, x) => s + x * x, 0));
const dot = (a: V, b: V) => a.reduce((s, x, i) => s + x * b[i], 0);
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const dp = (x: number, n: number) => String(Number(x.toFixed(n)));
const sig3 = (x: number) => String(Number(x.toPrecision(3)));
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const tri = (v: V) => v.map((x) => String(x + 0)).join(',');
/** The i, j, k parts of text such as "2i-j+4k" (a missing letter is a part of 0). */
function parseIjk(text: string): V {
  const out = [0, 0, 0];
  for (const t of text.replace(/\s+/g, '').match(/[+-]?[\d./]*[ijk]/g) ?? []) {
    const c = t.slice(0, -1);
    const m = /^([+-]?)([\d.]+)(?:\/([\d.]+))?$/.exec(c);
    out['ijk'.indexOf(t.slice(-1))] = m ? (m[1] === '-' ? -1 : 1) * Number(m[2]) / Number(m[3] ?? 1) : c === '-' ? -1 : 1;
  }
  return out;
}
/** Parts as a student types them: "3i-2j+k" (letters in the order given by `names`, a part of 0 left out). */
function combo(v: V, names: string[]): string {
  let out = '';
  v.forEach((c, k) => {
    if (Math.abs(c) < 1e-12) return;
    const body = Math.abs(c) === 1 ? names[k] : `${fracText(Math.abs(c))}${names[k]}`;
    out += `${c < 0 ? '-' : out ? '+' : ''}${body}`;
  });
  return out || '0';
}
const ijk = (v: V) => combo(v, ['i', 'j', 'k']);
function fracText(c: number): string {
  if (Math.abs(c - Math.round(c)) < 1e-9) return String(Math.round(c));
  for (let d = 2; d <= 12; d += 1) if (Math.abs(c * d - Math.round(c * d)) < 1e-9) return `${Math.round(c * d)}/${d}`;
  return String(c);
}
/** A unit vector as fractions, "2/7,-3/7,6/7": every part over the magnitude, which must be a whole number. */
function unit(v: V, over = mag(v)): string {
  expect(Math.abs(over - Math.round(over)), `${over} must be a whole number to type as fractions`).toBeLessThan(1e-9);
  const f = (x: number) => { const g = gcd(x, Math.round(over)); return Math.round(over) / g === 1 ? String(x / g) : `${x / g}/${Math.round(over) / g}`; };
  return v.map(f).join(',');
}

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', deg: 'deg', sup2: '²', radic: '√', hellip: '...' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{md?:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The numbers of a typed answer: a triple "(3, -2, 1)", a list "2 or -6", a ratio "1:2", "3i-2j+k", sqrt(35), 6sqrt(2), or algebra in a, b, c, d (tried at several values). */
function canon(t: string): number[] {
  let s = decode(t).trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-').replace(/√/g, 'sqrt');
  s = s.replace(/^[a-z]{1,2}=/, '').replace(/^\((.*,.*)\)$/, '$1');
  s = s.replace(/(?<=[\d)])(?:n|ms\^-1|ms-1)$/, '').replace(/(\d)root(\d+)/g, '$1sqrt($2)'); // a unit written after the number, and "6root2"
  const pm = /^(?:\u00b1|\+-)(\d+)$/.exec(s);
  if (pm) return [-Number(pm[1]), Number(pm[1])];
  const num = (e: string): number => {
    const f = e.replace(/[a-z]=/g, '').replace(/sqrt(\d+)/g, 'sqrt($1)').replace(/(\d)(?=sqrt|\()/g, '$1*').replace(/\)(?=[\d(])/g, ')*');
    return new Function('sqrt', `return (${f});`)(Math.sqrt) as number;
  };
  if (/(?<![a-z])(?:or|and)(?![a-z])/.test(s)) return s.split(/or|and|,/).filter(Boolean).map(num).sort((p, q) => p - q);
  const ratio = /^(\d+):(\d+)$/.exec(s);
  if (ratio) { const g = gcd(Number(ratio[1]), Number(ratio[2])); return [Number(ratio[1]) / g, Number(ratio[2]) / g]; }
  if (/^[0-9.+\-*/^(),]*(?:sqrt[0-9.+\-*/^(),]*)*$/.test(s)) return s.split(/,(?![^(]*\))/).map(num);
  if (/^[0-9.+\-ijk/]+$/.test(s) && /[ijk]/.test(s)) return parseIjk(s);
  const VALUES = [{ a: 2.3, b: -3.1, c: 1.7, d: 0.9 }, { a: -1.1, b: 4.7, c: 3.3, d: -2.6 }];
  const body = s.replace(/(\d|\))(?=[a-d(])/g, '$1*').replace(/([a-d])(?=[a-d(\d])/g, '$1*');
  return VALUES.map((v) => new Function('a', 'b', 'c', 'd', `return (${body});`)(v.a, v.b, v.c, v.d) as number);
}
const sameValue = (x: string, y: string, tol = 1e-6) => { const a = canon(x); const b = canon(y); return a.length === b.length && a.every((v, i) => close(v, b[i], tol)); };

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string; hints: string[] };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed', hints };
  });
}

// ---------- the recomputed keys, and the slip behind each wrong value ----------
type Slip = { value: string; says: RegExp };
type Check = { find: string; answer: string; slips?: Slip[] };

// a number found by scanning for a sign change (used where the page solves an equation)
function roots(f: (x: number) => number, lo = -40, hi = 40): number[] {
  const out: number[] = [];
  let prev = f(lo);
  for (let i = 1; i <= (hi - lo) * 1000; i += 1) {
    const x = lo + i / 1000;
    const y = f(x);
    if (Math.sign(y) !== Math.sign(prev) && Number.isFinite(y) && Number.isFinite(prev)) {
      let a = x - 0.001;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      const v = Math.round(((a + b) / 2) * 1e6) / 1e6;
      if (!out.includes(v)) out.push(v);
    }
    prev = y;
  }
  return out;
}
const list = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');
const isqrt = (n: number) => `sqrt(${Math.round(n)})`;

const P_READ: V = [2, 3, 4]; // the point drawn in the figure of the first lesson question (the figure test checks it)
const CUBOID = { a: [4, 0, 0], c: [0, 3, 0], d: [0, 0, 2] }; // the exam cuboid, 4 by 3 by 2
const PYR = { O: [0, 0, 0], A: [4, 0, 0], B: [4, 4, 0], C: [0, 4, 0], V: [2, 2, 5] };
const TRI = { A: [1, 1, 1], B: [3, 2, 3], C: [1, 4, 4] };
const CHECKS: Check[] = [
  // warm-up and recap
  { find: 'Find the magnitude of col(-6, 8)', answer: String(mag([-6, 8])), slips: [{ value: String(-6 + 8), says: /added the two parts/ }, { value: String(mag([-6, 8]) ** 2), says: /magnitude squared/ }] },
  { find: 'A is the point (1, -2) and B is the point (4, 2)', answer: tri(sub([4, 2], [1, -2])), slips: [{ value: tri(sub([1, -2], [4, 2])), says: /vec\(BA\)/ }, { value: tri(add([1, -2], [4, 2])), says: /added the coordinates/ }] },
  { find: 'find 2a - b', answer: combo(sub(mul(2, [3, -1]), [1, 4]), ['i', 'j']), slips: [{ value: combo(add(mul(2, [3, -1]), [1, 4]), ['i', 'j']), says: /added b/ }, { value: combo([2 * 3 - 1, 2 * -1], ['i', 'j']), says: /did not take away the j part/ }] },
  { find: 'Write sqrt(72) in the form', answer: `${Math.sqrt(36)}sqrt(2)`, slips: [{ value: `36sqrt(2)`, says: /square root of 36 is 6, not 36/ }] },
  { find: 'What fraction of the way from A to B is P', answer: '1/4', slips: [{ value: '1/3', says: /3 is the part PB/ }, { value: '3/4', says: /fraction taken by PB/ }] },
  { find: 'Solve x^2=49', answer: list(roots((x) => x * x - 49)), slips: [{ value: '7', says: /one solution/ }] },
  // 1. points and vectors in three dimensions
  { find: 'Write down the coordinates of the point P shown', answer: tri(P_READ), slips: [{ value: tri([3, 2, 4]), says: /swapped the x and y/ }, { value: tri([4, 3, 2]), says: /started with the z number/ }] },
  { find: 'Write col(2, -3, 5) in i, j, k notation', answer: ijk([2, -3, 5]), slips: [{ value: ijk([2, 3, 5]), says: /negative/ }, { value: ijk([5, -3, 2]), says: /swapped the top and the bottom/ }] },
  { find: 'Write 3i-2k as a column vector', answer: tri(parseIjk('3i-2k')), slips: [{ value: '3,-2', says: /needs three numbers/ }, { value: '3,-2,0', says: /put the -2 in the middle/ }] },
  { find: 'A point starts at (1, -2, 4)', answer: tri(add([1, -2, 4], [2, 3, -5])), slips: [{ value: tri(sub([1, -2, 4], [2, 3, -5])), says: /subtracted the vector/ }, { value: tri([2, 3, -5]), says: /the vector itself/ }] },
  { find: 'The vector from P to Q is 2i-j+4k', answer: tri(add([1, 1, -3], parseIjk('2i-j+4k'))), slips: [{ value: tri(sub([1, 1, -3], parseIjk('2i-j+4k'))), says: /subtracted the vector/ }, { value: tri(parseIjk('2i-j+4k')), says: /the vector, not the point/ }] },
  // 2. adding, subtracting, multiplying, parallel
  { find: 'Find col(2, -1, 3) + col(4, 5, -2)', answer: tri(add([2, -1, 3], [4, 5, -2])), slips: [{ value: tri(sub([2, -1, 3], [4, 5, -2])), says: /subtracted the second vector/ }, { value: tri([2 + 4, -1 + 5, 3]), says: /did not add the third parts/ }] },
  { find: 'find p - q', answer: ijk(sub([3, 1, -2], [1, -4, 1])), slips: [{ value: ijk(add([3, 1, -2], [1, -4, 1])), says: /That is p \+ q/ }, { value: ijk([3 - 1, 1 - 4, -2 - 1]), says: /1-\(-4\)=5/ }] },
  { find: 'find 3a', answer: tri(mul(3, [2, -1, 4])), slips: [{ value: tri([3 * 2, -1, 4]), says: /only the first part/ }, { value: tri(add([2, -1, 4], [3, 3, 3])), says: /added 3/ }] },
  { find: 'find 2a - 3b', answer: ijk(sub(mul(2, [1, 2, -1]), mul(3, [2, -1, 3]))), slips: [{ value: ijk(add(mul(2, [1, 2, -1]), mul(3, [2, -1, 3]))), says: /added 3b/ }, { value: ijk([2 * 1 - 3 * 2, 2 * 2 - 3, 2 * -1 - 3 * 3]), says: /4-\(-3\)=7/ }] },
  { find: 'col(p, 6, -3) is parallel to col(4, 2, -1)', answer: (() => { const k = 6 / 2; expect(-1 * k).toBe(-3); return String(k * 4); })(), slips: [{ value: String(4 / 3), says: /the wrong way round/ }] },
  { find: 'col(2, 0, -4) is parallel to col(-3, 0, t)', answer: (() => { const k = -3 / 2; expect(Math.abs(0 * k)).toBe(0); return String(-4 * k); })(), slips: [{ value: String(-4 * 1.5), says: /scale factor from 2 to -3 is negative/ }] },
  // 3. magnitude, unit vectors, direction
  { find: 'Find the magnitude of col(2, 3, 6)', answer: String(mag([2, 3, 6])), slips: [{ value: String(2 + 3 + 6), says: /added the parts/ }, { value: String(mag([2, 3, 6]) ** 2), says: /magnitude squared/ }] },
  { find: 'exact magnitude of 3i-j+5k', answer: isqrt(mag([3, -1, 5]) ** 2), slips: [{ value: String(3 + 1 + 5 - 2), says: /3-1\+5=7/ }, { value: isqrt(9 - 1 + 25), says: /subtracted the square of the j part/ }] },
  { find: 'Find |a| when a = 2i - 7j + 4k', answer: sig3(mag([2, -7, 4])), slips: [{ value: String(2 + 7 + 4), says: /added the sizes/ }, { value: sig3(Math.sqrt(4 + 49 - 16)), says: /subtracted the 4/ }] },
  { find: 'unit vector in the direction of col(2, -3, 6)', answer: unit([2, -3, 6]), slips: [{ value: unit([2, -3, 6], 2 + 3 + 6), says: /divided by 2\+3\+6/ }, { value: unit([2, 3, 6], 7), says: /lost the minus sign/ }] },
  { find: 'magnitude 15 that points in the same direction as col(2, 2, 1)', answer: tri(mul(15 / mag([2, 2, 1]), [2, 2, 1])), slips: [{ value: tri(mul(mag([2, 2, 1]), [2, 2, 1])), says: /multiplied by the magnitude/ }, { value: tri(mul(15, [2, 2, 1])), says: /multiplied by 15/ }] },
  { find: 'col(p, 2, 2) has magnitude 3, and p is positive', answer: String(roots((p) => mag([p, 2, 2]) - 3).filter((p) => p > 0)[0]), slips: [{ value: String(roots((p) => mag([p, 2, 2]) - 3).filter((p) => p < 0)[0]), says: /says p is positive/ }] },
  { find: 'angle between 2i+2j+k and the positive x-axis', answer: dp(deg(Math.acos(dot([2, 2, 1], [1, 0, 0]) / mag([2, 2, 1]))), 1), slips: [{ value: dp(deg(Math.acos(1 / 3)), 1), says: /used the z part/ }, { value: dp(deg(Math.asin(2 / 3)), 1), says: /used sine/ }] },
  { find: 'angle between -i+2j+2k and the positive x-axis', answer: dp(deg(Math.acos(dot([-1, 2, 2], [1, 0, 0]) / mag([-1, 2, 2]))), 1), slips: [{ value: dp(deg(Math.acos(1 / 3)), 1), says: /dropped the minus sign/ }] },
  // 4. position vectors, distance, midpoint, ratio
  { find: 'A is the point (3, 7, -1) and B is the point (8, 2, 4)', answer: tri(sub([8, 2, 4], [3, 7, -1])), slips: [{ value: tri(sub([3, 7, -1], [8, 2, 4])), says: /vec\(BA\)/ }, { value: tri(add([3, 7, -1], [8, 2, 4])), says: /added the coordinates/ }] },
  { find: 'vec(OA)=2i+j-3k and vec(OB)=4i-2j+k', answer: ijk(sub([4, -2, 1], [2, 1, -3])), slips: [{ value: ijk(sub([2, 1, -3], [4, -2, 1])), says: /vec\(BA\)/ }, { value: ijk(add([2, 1, -3], [4, -2, 1])), says: /added the position vectors/ }] },
  { find: 'distance between P (-1, 2, 5) and Q (3, -2, 7)', answer: String(mag(sub([3, -2, 7], [-1, 2, 5]))), slips: [{ value: String(4 + 4 + 2), says: /added the differences/ }, { value: String(mag(sub([3, -2, 7], [-1, 2, 5])) ** 2), says: /distance squared/ }] },
  { find: 'exact length of AB, where A is (1, 1, 1)', answer: isqrt(mag(sub([4, 3, -1], [1, 1, 1])) ** 2), slips: [{ value: String(3 + 2 + 2), says: /added the sizes of the differences, 3 \+ 2 \+ 2/ }, { value: String(Math.sqrt(9 + 4 - 4)), says: /\(-2\)\^2 as -4/ }] },
  { find: 'Find the position vector of the midpoint of AB', answer: tri(mul(0.5, add([2, -4, 6], [8, 0, -2]))), slips: [{ value: tri(add([2, -4, 6], [8, 0, -2])), says: /a \+ b\. Halve it/ }, { value: tri(mul(0.5, sub([8, 0, -2], [2, -4, 6]))), says: /half of vec\(AB\)/ }] },
  { find: 'A is (1, -2, 3) and B is (10, 7, -3). The point P is on AB', answer: tri(add([1, -2, 3], mul(1 / 3, sub([10, 7, -3], [1, -2, 3])))), slips: [{ value: tri(add([1, -2, 3], mul(2 / 3, sub([10, 7, -3], [1, -2, 3])))), says: /2 parts out of 3/ }, { value: tri(mul(1 / 3, sub([10, 7, -3], [1, -2, 3]))), says: /vec\(AP\)/ }] },
  { find: 'vec(AB) is col(-2, 5, 1) and A is the point (3, 0, -4)', answer: tri(add([3, 0, -4], [-2, 5, 1])), slips: [{ value: tri(sub([3, 0, -4], [-2, 5, 1])), says: /subtracted the vector/ }, { value: tri([-2, 5, 1]), says: /the vector, not the point/ }] },
  // 5. collinear points, parallelograms, the cuboid
  { find: 'and vec(AC)=s vec(AB). Find s', answer: (() => { const ab = sub([3, 5, 4], [1, 2, 3]); const ac = sub([7, 11, 6], [1, 2, 3]); const k = ac[0] / ab[0]; expect(mul(k, ab)).toEqual(ac); return String(k); })(), slips: [{ value: '1/3', says: /other way round/ }, { value: String(sub([7, 11, 6], [1, 2, 3])[0]), says: /6 is a part of vec\(AC\)/ }] },
  { find: 'Find the ratio AB : BC', answer: (() => { const ab = sub([3, 5, 4], [1, 2, 3]); const bc = sub([7, 11, 6], [3, 5, 4]); const k = bc[0] / ab[0]; expect(mul(k, ab)).toEqual(bc); return `1:${k}`; })(), slips: [{ value: '2:1', says: /BC : AB/ }, { value: `1:${sub([7, 11, 6], [1, 2, 3])[0] / sub([3, 5, 4], [1, 2, 3])[0]}`, says: /AC in place of BC/ }] },
  { find: 'C (7, p, -1) are collinear. Find p', answer: (() => { const ab = sub([3, 2, 1], [1, 0, 2]); const k = (7 - 1) / ab[0]; expect(-1 - 2).toBe(k * ab[2]); return String(k * ab[1]); })(), slips: [{ value: '2', says: /2 is the y part of vec\(AB\)/ }] },
  { find: 'ABCD is a parallelogram, with the corners in that order', answer: (() => { const A = [1, 2, 0]; const B = [4, 3, 2]; const C = [5, 6, 5]; const D = add(A, sub(C, B)); expect(sub(B, A)).toEqual(sub(C, D)); return tri(D); })(), slips: [{ value: tri(add([4, 3, 2], sub([5, 6, 5], [1, 2, 0]))), says: /b\+c-a/ }, { value: tri(sub(add([1, 2, 0], [4, 3, 2]), [5, 6, 5])), says: /a\+b-c/ }] },
  { find: 'Find vec(AG) in terms of a, c and d', answer: 'c+d-a', slips: [{ value: 'a-c-d', says: /vec\(GA\)/ }, { value: 'a+c+d', says: /vec\(OF\)/ }] },
  { find: 'M is the midpoint of OF', answer: '1/2(a+c+d)', slips: [{ value: 'a+c+d', says: /whole diagonal/ }, { value: '1/2(a+c)', says: /midpoint of OB/ }] },
  // 6. triangles, solids, context
  { find: 'Find AC^2', answer: String(mag(sub(TRI.C, TRI.A)) ** 2), slips: [{ value: String(0 + 3 + 3), says: /added the parts/ }, { value: dp(mag(sub(TRI.C, TRI.A)), 2), says: /length AC/ }] },
  { find: 'Find vec(VA) in i, j, k notation', answer: ijk(sub(PYR.A, PYR.V)), slips: [{ value: ijk(sub(PYR.V, PYR.A)), says: /vec\(AV\)/ }, { value: ijk(add(PYR.A, PYR.V)), says: /added the position vectors/ }] },
  { find: 'exact length of the edge VA', answer: isqrt(mag(sub(PYR.A, PYR.V)) ** 2), slips: [{ value: String(2 + 2 + 5), says: /ignoring the signs/ }, { value: isqrt(4 + 4 + 5), says: /did not square the 5/ }] },
  { find: 'magnitude of the resultant force, in newtons', answer: String(mag(add([3, -1, 2], [-1, 5, 2]))), slips: [{ value: sig3(mag([3, -1, 2]) + mag([-1, 5, 2])), says: /added the magnitudes/ }] },
  { find: 'Find its speed in m/s', answer: String(mag([6, 2, -3])), slips: [{ value: String(6 + 2 + 3), says: /added the sizes of the parts/ }, { value: String(6 + 2 - 3), says: /You added the parts/ }] },
  // flip
  { find: 'The distance AB is 13. Find the two possible values of t', answer: list(roots((k) => mag(sub([4, k, 15], [1, -2, 3])) - 13)), slips: [{ value: '2', says: /one of two values/ }, { value: '-6', says: /one of two values/ }] },
  { find: 'magnitude 21 in the same direction as col(2, -3, 6)', answer: tri(mul(21 / mag([2, -3, 6]), [2, -3, 6])), slips: [{ value: tri(mul(21, [2, -3, 6])), says: /multiplied by 21/ }, { value: unit([2, -3, 6]), says: /unit vector/ }] },
  { find: 'A is (1, 2, 3) and M is (4, 0, -1). Find the coordinates of B', answer: tri(sub(mul(2, [4, 0, -1]), [1, 2, 3])), slips: [{ value: tri(mul(0.5, add([1, 2, 3], [4, 0, -1]))), says: /midpoint of A and M/ }, { value: tri(sub(mul(2, [1, 2, 3]), [4, 0, -1])), says: /2a-m/ }] },
  { find: 'A is (2, -1, 0) and P is (4, 1, 2)', answer: tri(add([4, 1, 2], mul(2, sub([4, 1, 2], [2, -1, 0])))), slips: [{ value: tri(add([4, 1, 2], sub([4, 1, 2], [2, -1, 0]))), says: /same size as AP/ }] },
  // mixed review
  { find: 'find |a + b| to 3 significant figures', answer: sig3(mag(add([2, 3, -1], [-1, 4, 2]))), slips: [{ value: sig3(mag([2, 3, -1]) + mag([-1, 4, 2])), says: /added the two magnitudes/ }, { value: sig3(mag(sub([2, 3, -1], [-1, 4, 2]))), says: /You found/ }] },
  { find: 'Find |vec(OM)| to 3 significant figures', answer: sig3(mag(mul(0.5, add([1, 5, -2], [7, -3, 4])))), slips: [{ value: sig3(mag(mul(0.5, sub([7, -3, 4], [1, 5, -2])))), says: /half of vec\(AB\)/ }] },
  { find: 'unit vector in the direction of col(-2, 1, -2)', answer: unit([-2, 1, -2]), slips: [{ value: unit([2, 1, 2], 3), says: /lost the minus signs/ }, { value: unit([-2, 1, -2], 2 + 1 + 2), says: /divided by 2\+1\+2/ }] },
  { find: 'C (5, t, 5) are collinear', answer: (() => { const ab = sub([3, 5, 4], [1, 2, 3]); const s = (5 - 1) / ab[0]; expect(s * ab[2]).toBe(5 - 3); return String(2 + s * ab[1]); })(), slips: [{ value: String((5 - 1) / 2 * 3), says: /y part of vec\(AC\)/ }] },
  // exam style
  { find: 'Find the exact value of |p + 2q|', answer: isqrt(mag(add([2, -1, 2], mul(2, [1, 3, -1]))) ** 2), slips: [{ value: isqrt(mag(sub([2, -1, 2], mul(2, [1, 3, -1]))) ** 2), says: /You found p - 2q/ }, { value: String(4 + 5 + 0), says: /added the parts of the sum/ }] },
  { find: 'Show that t^2-2t-8=0', answer: (() => { for (const t of [-3.5, 0, 1, 2.25, 6]) expect(mag([t - 1, 2, 6]) ** 2 - 49).toBeCloseTo(t * t - 2 * t - 8, 9); return list(roots((t) => mag([t - 1, 2, 6]) - 7)); })(), slips: [{ value: '4', says: /one of the two values/ }, { value: '-4 or 2', says: /changed the sign of both roots/ }] },
  { find: 'angle between the diagonal OF and the base OABC', answer: (() => { const OF = add(add(CUBOID.a, CUBOID.c), CUBOID.d); const OB = add(CUBOID.a, CUBOID.c); const viaDot = deg(Math.acos(dot(OF, OB) / (mag(OF) * mag(OB)))); const viaTan = deg(Math.atan(CUBOID.d[2] / mag(OB))); expect(viaDot).toBeCloseTo(viaTan, 9); return dp(viaDot, 1); })(), slips: [{ value: dp(deg(Math.atan(5 / 2)), 1), says: /wrong way round/ }, { value: dp(deg(Math.atan(2 / 3)), 1), says: /used OC, 3/ }] },
  { find: 'Find vec(OQ) in terms of a and b', answer: (() => { const a = [1, 0]; const b = [0, 1]; const P = add(a, mul(2 / 3, sub(b, a))); const Q = mul(0.5, P); return combo(Q, ['a', 'b']); })(), slips: [{ value: combo(add([1, 0], mul(2 / 3, [-1, 1])), ['a', 'b']), says: /That is vec\(OP\)/ }, { value: combo(mul(0.5, add([1, 0], mul(1 / 3, [-1, 1]))), ['a', 'b']), says: /swapped the ratio/ }] },
  { find: 'Find the exact magnitude of F_3', answer: (() => { const F3 = mul(-1, add([2, -1, 3], [-1, 4, -5])); return isqrt(mag(F3) ** 2); })(), slips: [{ value: '0', says: /resultant of all three forces is zero/ }] },
];

// the conversion questions say what the other form is; every exact key has its decimal slip; every 3 s.f. key has its exact slip
const more = (find: string, ...slips: Slip[]) => CHECKS.find((c) => c.find === find)!.slips!.push(...slips);
more('Write col(2, -3, 5) in i, j, k notation', { value: tri([2, -3, 5]), says: /That is the column vector/ });
more('Write 3i-2k as a column vector', { value: '3i-2k', says: /That is the i, j, k form/ });
const DECIMAL = /That is the decimal value\. The question asks for the exact value/;
const EXACT = /That is the exact value\. Give it to 3 significant figures/;
more('Write sqrt(72) in the form', { value: dp(Math.sqrt(72), 2), says: DECIMAL }, { value: '36root2', says: /square root of 36 is 6/ });
more('exact magnitude of 3i-j+5k', { value: dp(Math.sqrt(35), 2), says: DECIMAL });
more('exact length of AB, where A is (1, 1, 1)', { value: dp(Math.sqrt(17), 2), says: DECIMAL });
more('exact length of the edge VA', { value: dp(Math.sqrt(33), 2), says: DECIMAL });
more('Find the exact value of |p + 2q|', { value: sig3(Math.sqrt(41)), says: DECIMAL });
more('Find the exact magnitude of F_3', { value: sig3(Math.sqrt(14)), says: DECIMAL });
more('Find |a| when a = 2i - 7j + 4k', { value: 'sqrt(69)', says: EXACT });
more('find |a + b| to 3 significant figures', { value: 'sqrt(51)', says: EXACT });
more('Find |vec(OM)| to 3 significant figures', { value: 'sqrt(18)', says: EXACT });
more('angle between the diagonal OF and the base OABC', { value: dp(deg(Math.atan(2 / 4)), 1), says: /used OA, 4/ });

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (!matches(c.answer, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.answer}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!sameValue(k, c.answer)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.answer}"`);
    for (const s of c.slips ?? []) {
      // every entry that accepts this slip value is paired with it (the checker may read two spellings, such as 36sqrt(2) and 36root2, as one value)
      const lis = q.wrongs.filter((w) => matches(s.value, w.values, q.mode));
      if (lis.length === 0) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      if (matches(s.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      if (sameValue(s.value, c.answer) && !/column vector|i, j, k form/.test(s.says.source)) problems.push(`${c.find}: the slip value "${s.value}" is really right`);
      for (const li of lis) {
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 90)}`);
        for (const v of li.values) if (!sameValue(v, s.value, 0.01)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(56);
  expect(qs.length).toBe(67); // 65 and the two "Push it!" questions
  expect(qs.filter((q) => q.type === 'mc').length).toBe(9);
  expect(problems).toEqual([]);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('A point starts at (1, -2, 4)', ['(3, 1, -1)', '3,1,-1', '(3,1,-1)', '3 1 -1', '( 3 , 1 , -1 )', '(3, 1, −1)']);
  reject('A point starts at (1, -2, 4)', ['(3, 1)', '(1, 3, -1)', '(3, -1, 1)', '(-1, -5, 9)', '3.5,1,-1']);
  accept('Write col(2, -3, 5) in i, j, k notation', ['2i-3j+5k', '2i - 3j + 5k', '-3j+2i+5k', '5k-3j+2i', '2i-3j+5k.']);
  reject('Write col(2, -3, 5) in i, j, k notation', ['2i+3j+5k', '5i-3j+2k', '2i-3j', '(2, -3, 5)']);
  accept('Find col(2, -1, 3) + col(4, 5, -2)', ['(6, 4, 1)', '6,4,1']);
  accept('Write 3i-2k as a column vector', ['(3, 0, -2)', '3,0,-2']);
  reject('Write 3i-2k as a column vector', ['(3, -2)', '(3, -2, 0)', '3i-2k']);
  accept('exact magnitude of 3i-j+5k', ['sqrt(35)', '√35', 'sqrt35', '√(35)', 'sqrt( 35 )', 'SQRT(35)']);
  reject('exact magnitude of 3i-j+5k', ['5.92', '35', 'sqrt(33)', '7']);
  accept('Find |a| when a = 2i - 7j + 4k', ['8.31', '8.310', '8.31.']);
  reject('Find |a| when a = 2i - 7j + 4k', ['8.3', '8.30', '8.306', '69']);
  accept('unit vector in the direction of col(2, -3, 6)', ['(2/7, -3/7, 6/7)', '2/7,-3/7,6/7', '( 2/7 , -3/7 , 6/7 )']);
  reject('unit vector in the direction of col(2, -3, 6)', ['(2/7, 3/7, 6/7)', '(2/11, -3/11, 6/11)']);
  accept('What fraction of the way from A to B is P', ['1/4', '0.25', '2/8']);
  reject('What fraction of the way from A to B is P', ['1/3', '3/4', '4']);
  accept('Solve x^2=49', ['7 or -7', '-7 or 7', '7, -7', '7 and -7', 'x=7 or x=-7', '-7,7']);
  reject('Solve x^2=49', ['7', '-7', '49', '7 or 7']);
  accept('Find the ratio AB : BC', ['1:2', '1 : 2', '1: 2']);
  reject('Find the ratio AB : BC', ['2:1', '1:3', '2', '1/2']);
  accept('Find the two possible values of t', ['2 or -6', '-6 or 2', '2, -6', 't=2 or t=-6', '2 and -6']);
  reject('Find the two possible values of t', ['2', '-6', '6 or -2', '2 or 6']);
  accept('Show that t^2-2t-8=0', ['4 or -2', '-2 or 4', '4, -2', 't=4 or t=-2', '4 and -2']);
  reject('Show that t^2-2t-8=0', ['4', '2 or -4', '-2']);
  accept('Find vec(AG) in terms of a, c and d', ['c+d-a', '-a+c+d', 'c + d - a', 'd+c-a', '-a+d+c']);
  reject('Find vec(AG) in terms of a, c and d', ['a-c-d', 'a+c+d', 'c+d+a']);
  accept('M is the midpoint of OF', ['1/2(a+c+d)', '0.5(a+c+d)', '(a+c+d)/2', '1/2a+1/2c+1/2d', 'a/2+c/2+d/2', '0.5a+0.5c+0.5d']);
  reject('M is the midpoint of OF', ['a+c+d', '1/2(a+c)', '1/2(a+c-d)']);
  accept('Find vec(OQ) in terms of a and b', ['1/6a+1/3b', '1/6(a+2b)', '(a+2b)/6', 'a/6+b/3', '1/3b+1/6a']);
  reject('Find vec(OQ) in terms of a and b', ['1/3a+2/3b', '1/3a+1/6b', '1/6a+1/6b']);
  accept('Find the exact value of |p + 2q|', ['sqrt(41)', '√41', 'sqrt41']);
  accept('Find the vector of magnitude 21', ['(6, -9, 18)', '6,-9,18']);
  accept('Write sqrt(72) in the form', ['6sqrt(2)', '6√2', '6sqrt2', '6*sqrt(2)']);
  reject('Write sqrt(72) in the form', ['2sqrt(18)', '36sqrt(2)', '8.49']);
  accept('Find |vec(OM)| to 3 significant figures', ['4.24', '4.240']);
  accept('Find AC^2', ['18', '18.0']);
  reject('Find AC^2', ['4.24', '9', '3']);
});

// ---------- multiple-choice keys, decided from the numbers ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]), raw: m[3] }));
};
const triple = (text: string): V => { const m = /\(\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/.exec(text.replace(/−/g, '-')); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : []; };
const fractionTriple = (text: string): V => [...text.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
/** Whether b is a scalar multiple of a (every part scaled by one number; a part of 0 stays 0). */
const isMultiple = (a: V, b: V) => { const k = a.findIndex((x) => x !== 0); const s = b[k] / a[k]; return s !== 0 && a.every((x, i) => close(s * x, b[i])); };

test('multiple-choice keys: each correct option is the one the numbers give, and each reason quotes right numbers', () => {
  // the point on the z-axis has x = 0 and y = 0
  const z = options('Which of these points lies on the z-axis');
  expect(z.map((o) => { const v = triple(o.text); return v[0] === 0 && v[1] === 0; })).toEqual(z.map((o) => o.correct));
  // parallel to (2, -4, 6)
  const par = options('Which of these vectors is parallel to col(2, -4, 6)');
  expect(par.map((o) => isMultiple([2, -4, 6], triple(o.text)))).toEqual(par.map((o) => o.correct));
  expect(6 * 0.5).toBe(3); // the reason: the third part of (1, -2, 4) would have to be 3
  expect(mul(-1, [2, -4, 6])).toEqual([-2, 4, -6]); // the reason: reversing all three parts gives (-2, 4, -6)
  expect(par[1].why).toContain('6 would need to become 3');
  expect(par[2].why).toContain('(-2, 4, -6)');
  // unit vector: only the correct option has magnitude 1; the reasons quote 0.87 and 0.58
  const un = options('Which of these is a unit vector');
  expect(un.map((o) => close(mag(fractionTriple(o.text)), 1))).toEqual(un.map((o) => o.correct));
  expect(dp(mag([0.5, 0.5, 0.5]), 2)).toBe('0.87');
  expect(dp(mag([1 / 3, 1 / 3, 1 / 3]), 2)).toBe('0.58');
  expect(un[1].why).toContain('0.87');
  expect(un[2].why).toContain('0.58');
  expect(un[1].why).toContain('3/4');
  expect(un[2].why).toContain('1/3');
  // the midpoint: the position vector is (a + b)/2 for any a, b; half of (b - a) is not it, and a + b is twice it
  const mid = options('Which expression is the position vector of the midpoint of AB');
  for (const [a, b] of [[[1, 2, 3], [5, -4, 9]], [[-2, 0, 7], [3, 3, -1]]]) {
    const m = mul(0.5, add(a, b));
    const forms: V[] = [mul(0.5, add(a, b)), mul(0.5, sub(b, a)), add(a, b)];
    expect(forms.map((f) => f.every((x, i) => close(x, m[i])))).toEqual([true, false, false]);
    expect(add(a, b).every((x, i) => close(x, 2 * m[i]))).toBe(true);
  }
  expect(mid.map((o) => o.correct)).toEqual([true, false, false]);
  expect(mid[0].text).toBe('1/2(a + b)');
  // the right angle: AB^2 + BC^2 = AC^2 holds for the page's triangle, with the right angle at B; AB = BC does not make a right angle
  const sq = (p: V, q: V) => Math.round(mag(sub(q, p)) ** 2);
  const [AB2, BC2, AC2] = [sq(TRI.A, TRI.B), sq(TRI.B, TRI.C), sq(TRI.A, TRI.C)];
  expect([AB2, BC2, AC2]).toEqual([9, 9, 18]);
  expect(AB2 + BC2).toBe(AC2);
  expect(AB2 + AC2).not.toBe(BC2);
  expect(AB2 + AC2).toBe(27);
  const isoceles = [[0, 0, 0], [2, 0, 0], [1, Math.sqrt(3.75), 0]]; // sides 2, 2, 1: AB = BC, and the triangle has no right angle
  const [a2, b2, c2] = [sq(isoceles[0], isoceles[1]), sq(isoceles[1], isoceles[2]), sq(isoceles[0], isoceles[2])];
  expect(close(a2, b2)).toBe(false);
  const iso2 = [[0, 0, 0], [1, 0, 0], [0.5, Math.sqrt(3) / 2, 0]]; // equilateral: AB = BC and no right angle
  expect(close(sq(iso2[0], iso2[1]), sq(iso2[1], iso2[2]))).toBe(true);
  expect(close(sq(iso2[0], iso2[1]) + sq(iso2[1], iso2[2]), sq(iso2[0], iso2[2]))).toBe(false);
  void c2;
  const rt = options('Which statement shows that ABC has a right angle at B');
  expect(rt.map((o) => o.correct)).toEqual([true, false, false]);
  expect(rt[0].text).toContain('9 + 9 = 18');
  expect(rt[2].why).toContain('9 + 18 is 27');
  // Ella: |(2, -3, 6)| is 7; she wrote sqrt(4 + 9 + 6); adding the parts gives 5
  expect(mag([2, -3, 6])).toBe(7);
  expect(4 + 9 + 36).toBe(49);
  expect(2 - 3 + 6).toBe(5);
  expect(options('Ella says').find((o) => o.correct)?.text).toContain('4 + 9 + 36, which is 7');
  expect(options('Ella says')[2].why).toContain('2 - 3 + 6 is 5');
  // Tom: twice (1, 2, 3) is (2, 4, 6), not (2, 4, 7)
  expect(mul(2, [1, 2, 3])).toEqual([2, 4, 6]);
  expect(isMultiple([1, 2, 3], [2, 4, 7])).toBe(false);
  expect(options('Tom says').find((o) => o.correct)?.text).toContain('Twice (1, 2, 3) is (2, 4, 6), not (2, 4, 7)');
  // Priya: the sum is (6, 4, 8), and the midpoint is (3, 2, 4)
  expect(add([2, 4, 6], [4, 0, 2])).toEqual([6, 4, 8]);
  expect(mul(0.5, add([2, 4, 6], [4, 0, 2]))).toEqual([3, 2, 4]);
  expect(options('Priya says').find((o) => o.correct)?.text).toContain('(6, 4, 8), which is (3, 2, 4)');
  // the vector AB from A (1, 2, 3) to B (4, 0, 5); BA is its negative; the third option is the sum
  const ab = options('Which is the vector vec(AB)');
  expect(ab.map((o) => triple(o.text))).toEqual([sub([4, 0, 5], [1, 2, 3]), sub([1, 2, 3], [4, 0, 5]), add([1, 2, 3], [4, 0, 5])]);
  expect(ab.map((o) => o.correct)).toEqual([true, false, false]);
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const ab = sub([8, 6, 5], [2, 0, -1]);
  const frac23 = 2 / 3;
  const ap = mul(frac23, ab);
  const AB5 = sub([2, 1, 1], [0, 0, 0]);
  const expected: number[] = [
    ...[2, 0, -3], // col(2, 0, -3) in i, j, k
    ...mul(3, [-1, 3, 2]), ...add([2, 1, -1], mul(3, [-1, 3, 2])), // a + 3b: 3b = (-3, 9, 6), sum (-1, 10, 5)
    mag([1, -2, 2]), -2 / 3, 2 / 3, // the unit vector of (1, -2, 2)
    mag([2, 1, 2]), Number(dp(deg(Math.acos(2 / 3)), 1)), // the angle of (2, 1, 2) with the x-axis
    frac23, ap[0], add([2, 0, -1], ap)[1], // P on AB with AP : PB = 2 : 1: the fraction, AP, then the y coordinate of P
    sub([6, 4, 5], [0, 1, 2])[0], sub([6, 4, 5], [0, 1, 2])[0] / AB5[0], // AC = (6, 3, 3) = 3 AB
    ...add([4, 1, -3], [-2, 2, 9]), mag(add([4, 1, -3], [-2, 2, 9])), // the resultant (2, 3, 6) and its magnitude 7
  ];
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((b, i) => expect(canon(decode(b))[0], `blank ${i} "${b}"`).toBeCloseTo(expected[i], 9));
  // the unit vector sums of squares are 1, and the first part 1/3 is not a blank
  expect(mul(1 / 3, [1, -2, 2]).reduce((s, x) => s + x * x, 0)).toBeCloseTo(1, 12);
  expect(sub([6, 3, 3], [0, 1, 2]).length).toBe(3);
  expect(mul(3, [2, 1, 1])).toEqual([6, 3, 3]); // A (0, 1, 2), B (2, 2, 3), C (6, 4, 5): AB = (2, 1, 1), AC = (6, 3, 3)
  expect(sub([2, 2, 3], [0, 1, 2])).toEqual([2, 1, 1]);
  expect(sub([6, 4, 5], [0, 1, 2])).toEqual([6, 3, 3]);
});

// ---------- every calculation written as {m:a=b=c} ----------
function frac(s: string): string {
  let out = s;
  for (;;) {
    const i = out.indexOf('frac(');
    if (i < 0) return out;
    let depth = 0;
    let comma = -1;
    let end = -1;
    for (let k = i + 4; k < out.length; k += 1) {
      if (out[k] === '(') depth += 1;
      else if (out[k] === ')') { depth -= 1; if (depth === 0) { end = k; break; } } else if (out[k] === ',' && depth === 1) comma = k;
    }
    if (comma < 0 || end < 0) return '';
    out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
  }
}
function evalPiece(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  s = frac(s);
  s = s.replace(/cos\^\(-1\)\(/g, 'ACOS(').replace(/tan\^\(-1\)\(/g, 'ATAN(').replace(/sqrt\(/g, 'SQRT(');
  s = s.replace(/(\d+(?:\.\d+)?)deg/g, '$1').replace(/\^/g, '**').replace(/(\d)\s*(?=SQRT|\()/g, '$1*').replace(/\)\s*(?=\d)/g, ')*');
  if (!/^[\d\s.+\-*/()]*$/.test(s.replace(/ATAN|ACOS|SQRT/g, ''))) return null;
  try {
    return new Function('ATAN', 'ACOS', 'SQRT', `return (${s});`)((x: number) => deg(Math.atan(x)), (x: number) => deg(Math.acos(x)), Math.sqrt) as number;
  } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right (to the rounding it shows)', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const values = m[1].split(/~=|=/).map(evalPiece).filter((v): v is number => v !== null && Number.isFinite(v));
    if (values.length < 2) continue;
    checked += 1;
    if (Math.max(...values) - Math.min(...values) > (/\^\(-1\)/.test(m[1]) ? 0.06 : 0.006)) problems.push(`{m:${m[1]}} gives ${values.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(90);
  expect(problems).toEqual([]);
});

// ---------- the general rules, pinned with the maths behind them (brute force over many vectors) ----------
const GRID = [-3, -2, -1, 0, 1, 2, 3];
const allVectors: V[] = GRID.flatMap((x) => GRID.flatMap((y) => GRID.map((z) => [x, y, z])));
test('the general rules on the page are true, and each rule sentence is on the page', () => {
  const text = plain(SOURCE);
  // the magnitude is Pythagoras twice, is never negative, and is 0 only for the zero vector
  for (const [x, y, z] of allVectors) {
    const floor = Math.hypot(x, y);
    expect(Math.hypot(floor, z)).toBeCloseTo(Math.sqrt(x * x + y * y + z * z), 12);
    expect(mag([x, y, z])).toBeGreaterThanOrEqual(0);
    expect(mag([x, y, z]) === 0).toBe(x === 0 && y === 0 && z === 0);
  }
  // the distance from the origin to (x, y, z) is the magnitude, and the distance between two points is the magnitude of AB
  for (const [a, b] of [[[1, 2, 3], [4, 6, 15]], [[-1, 2, 5], [3, -2, 7]], [[2, 1, -3], [-1, 5, 9]]]) expect(mag(sub(b, a))).toBeCloseTo(Math.sqrt(a.reduce((s, x, i) => s + (b[i] - x) ** 2, 0)), 12);
  // a unit vector has magnitude 1 and a vector of length m in the direction of a is m times it (same direction: a positive multiple)
  for (const a of allVectors.filter((v) => mag(v) > 0)) {
    const hat = mul(1 / mag(a), a);
    expect(mag(hat)).toBeCloseTo(1, 12);
    for (const m of [3, 15, 21]) { const w = mul(m, hat); expect(mag(w)).toBeCloseTo(m, 12); expect(isMultiple(a, w)).toBe(true); expect(dot(a, w)).toBeGreaterThan(0); }
    expect(mul(mag(a), hat).every((x, i) => close(x, a[i], 1e-12))).toBe(true);
  }
  // b = k a with k not 0: every part scales by the same k, so a part of 0 stays 0, and a negative k reverses the direction
  for (const a of allVectors.filter((v) => mag(v) > 0)) for (const k of [-3, -1.5, 0.5, 2]) {
    const b = mul(k, a);
    expect(isMultiple(a, b)).toBe(true);
    a.forEach((x, i) => { if (x === 0) expect(b[i] === 0).toBe(true); });
    expect(dot(a, b) < 0).toBe(k < 0);
  }
  expect(isMultiple([1, 2, 3], [2, 4, 7])).toBe(false);
  // midpoint, and the point that divides AB with AP : PB = m : n (between A and B)
  const A: V = [3, 0, 0];
  const B: V = [0, 7, 3];
  for (const [m, n] of [[1, 2], [2, 1], [3, 5], [1, 1]]) {
    const P = add(A, mul(m / (m + n), sub(B, A)));
    expect(mag(sub(P, A)) / mag(sub(B, P))).toBeCloseTo(m / n, 12);
    expect(mag(sub(P, A)) + mag(sub(B, P))).toBeCloseTo(mag(sub(B, A)), 12);
  }
  [2, 7 / 3, 1].forEach((x, i) => expect(add(A, mul(1 / 3, sub(B, A)))[i]).toBeCloseTo(x, 12));
  expect(add(A, mul(1 / 3, sub(B, A)))[0]).toBeCloseTo(2, 12);
  expect(mul(0.5, add(A, B))).toEqual(add(A, mul(0.5, sub(B, A))));
  // collinear: AC = k AB; k between 0 and 1 puts C between A and B, k above 1 puts B between A and C, k negative puts A between C and B
  const d: V = [-1, 2, 1];
  const A2: V = [3, 0, 0];
  const Bq = add(A2, d);
  const at = (k: number) => add(A2, mul(k, d));
  const dist = (p: V, q: V) => mag(sub(q, p));
  expect(dist(A2, at(0.5)) + dist(at(0.5), Bq)).toBeCloseTo(dist(A2, Bq), 12);
  expect(dist(A2, Bq) + dist(Bq, at(2))).toBeCloseTo(dist(A2, at(2)), 12);
  expect(dist(at(-1), A2) + dist(A2, Bq)).toBeCloseTo(dist(at(-1), Bq), 12);
  // the page's collinear example, and the ratio BC = 2 AB
  expect(sub([2, 2, 1], [3, 0, 0])).toEqual([-1, 2, 1]);
  expect(sub([0, 6, 3], [2, 2, 1])).toEqual([-2, 4, 2]);
  // a parallelogram ABCD (corners in order) has AB = DC with D = A + C - B, and its diagonals share a midpoint
  for (const [a, b, c] of [[[1, 2, 0], [4, 3, 2], [5, 6, 5]], [[0, 0, 0], [3, -1, 2], [5, 5, -4]]]) {
    const D = add(a, sub(c, b));
    expect(sub(b, a)).toEqual(sub(c, D));
    expect(sub(D, a)).toEqual(sub(c, b));
    expect(mul(0.5, add(a, c))).toEqual(mul(0.5, add(b, D)));
  }
  // the converse of Pythagoras in space: AB^2 + BC^2 - AC^2 = 2 BA . BC, so it is 0 exactly when the angle at B is a right angle (checked on random triangles)
  for (let i = 0; i < 400; i += 1) {
    const p = [i % 7, (i * 3) % 5 - 2, (i * 5) % 4].map((x) => x + 0);
    const q = [(i * 2) % 6 - 1, i % 3, (i * 7) % 5].map((x) => x + 0);
    const r = [(i * 11) % 7 - 3, (i * 3) % 4, i % 5 - 1].map((x) => x + 0);
    const lhs = mag(sub(q, p)) ** 2 + mag(sub(r, q)) ** 2 - mag(sub(r, p)) ** 2;
    expect(lhs).toBeCloseTo(2 * dot(sub(p, q), sub(r, q)), 9);
  }
  // the direction angle: cos alpha = x / |a| is the cosine of the angle with the positive x-axis (0 to 180 degrees), more than 90 degrees when x < 0, and the three squares sum to 1
  for (const a of allVectors.filter((v) => mag(v) > 0)) {
    const [x, y, z] = a;
    const alpha = deg(Math.acos(x / mag(a)));
    expect(alpha).toBeGreaterThanOrEqual(0);
    expect(alpha).toBeLessThanOrEqual(180);
    expect(alpha > 90).toBe(x < 0);
    expect(alpha === 90).toBe(x === 0);
    expect((x / mag(a)) ** 2 + (y / mag(a)) ** 2 + (z / mag(a)) ** 2).toBeCloseTo(1, 12);
    // the angle with the axis, from the dot product with i, j or k
    expect(Math.cos(rad(alpha))).toBeCloseTo(dot(a, [1, 0, 0]) / mag(a), 12);
  }
  // the right triangle of the figure: for (2, 2, 1) the side next to the angle is 2, the upright side is sqrt(5) and the vector is 3
  expect(Math.hypot(2, 1)).toBeCloseTo(Math.sqrt(5), 12);
  expect(Math.sqrt(5 ** 1 + 2 * 2)).toBeCloseTo(3, 12);
  expect(dp(deg(Math.acos(1 / 3)), 1)).toBe('70.5');
  expect(dp(deg(Math.acos(-1 / 3)), 1)).toBe('109.5');
  expect(dp(deg(Math.acos(2 / 3)), 1)).toBe('48.2');
  expect(dp(Math.sqrt(35), 2)).toBe('5.92');
  // the space diagonal of a 4 by 3 by 12 box is 13, and of the bottom face is only 5
  expect(mag([4, 3, 12])).toBe(13);
  expect(mag([4, 3, 0])).toBe(5);
  // equilibrium: the resultant of all three forces is zero, so the third is the negative of the sum of the other two
  expect(add(add([2, -1, 3], [-1, 4, -5]), mul(-1, add([2, -1, 3], [-1, 4, -5])))).toEqual([0, 0, 0]);
  // a missing part with a squared equation has two values: y^2 = 49 gives 7 and -7, and both give magnitude 9
  expect(mag([4, 7, 4])).toBe(9);
  expect(mag([4, -7, 4])).toBe(9);
  expect(roots((y) => mag([4, y, 4]) - 9)).toEqual([-7, 7]);
  // the pinned sentences
  for (const s of [
    'This holds for every vector a=x i+y j+z k. The squares are never negative, so the magnitude is never negative.',
    'Only the zero vector has magnitude 0.',
    'For any non-zero vector a, divide by its magnitude to get the unit vector in the same direction.',
    'two non-zero vectors are parallel when one is a scalar multiple of the other: b=s a for some number s that is not 0. The letter is s, not k, because k is the unit vector up the z-axis.',
    'If a part of a is 0, the matching part of b must be 0 as well, because s*0=0.',
    'three distinct points A, B and C are collinear when vec(AC)=s vec(AB) for some number s.',
    'If s is between 0 and 1, then C is between A and B. If s is more than 1, then C is beyond B. If s is negative, then C is on the other side of A.',
    'A four-sided shape ABCD, with the corners in that order, is a parallelogram when A, B and C are not on one line and vec(AB)=vec(DC). Then d=a+c-b.',
    'A positive number keeps the direction and multiplies the length by that number. A negative number also reverses the direction.',
    'This layout is called right-handed.',
    'four facts for any two points A and B',
    'If P is on the line AB, between A and B, with AP : PB = m : n, then P is frac(m, m+n) of the way from A to B',
    'It works in space because every triangle lies in one flat plane. You do not need the scalar product.',
    'Take both roots: a missing part can be positive or negative.',
    'Take a non-zero vector a and call its angle with the positive x-axis alpha, where alpha is between 0deg and 180deg.',
    'For a non-zero vector a=x i+y j+z k:',
    'If x is negative, cos(alpha) is negative, so alpha is more than 90deg.',
    'For any non-zero vector, the three squares cos^2(alpha), cos^2(beta) and cos^2(gamma) for the angles with the three axes add to 1.',
    'OCR A does not ask for the direction of a three-dimensional vector',
  ]) expect(text, s).toContain(s);
  expect(SOURCE).not.toMatch(/\b(?:every|always)\b[^.]*\bparallelogram\b/);
});

// ---------- hints, format examples ----------
test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    const keyNumbers = new Set(q.answers.flatMap((a) => [...a.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Math.abs(Number(m[0])))).filter((v) => !Number.isInteger(v) || v >= 10).map(String));
    for (const h of q.hints) {
      for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
      for (const a of q.answers) if (/[a-z]/.test(a) && a.length > 3 && h.replace(/\s+/g, '').includes(a.replace(/\s+/g, ''))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${a}`);
    }
    const m = /Type [^.]* like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- the pictures ----------
type Pt = [number, number];
type Seg = { name: string; kind: 'vec' | 'guide' | 'edge'; cls: string; from: V; vec: V; tail: Pt; tip: Pt };
type Circle = { name: string; c: Pt };
type Lbl = { for: string; x: number; y: number; anchor: string; text: string };
const S = 0.6 * Math.SQRT1_2;

/** Read the drawing back from a figure's SVG. */
function measure(svg: string) {
  const num = (s: string) => s.split(',').map(Number);
  const segs: Seg[] = [];
  for (const m of svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)"><line class="([^"]*)" x1="([\d.-]+)" y1="([\d.-]+)" x2="[\d.-]+" y2="[\d.-]+"\/><polygon points="([\d.-]+),([\d.-]+) /g)) segs.push({ name: m[1], kind: 'vec', cls: m[4], from: num(m[2]), vec: num(m[3]), tail: [+m[5], +m[6]], tip: [+m[7], +m[8]] });
  for (const m of svg.matchAll(/<line class="guide" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)) segs.push({ name: m[1], kind: 'guide', cls: 'guide', from: num(m[2]), vec: num(m[3]), tail: [+m[4], +m[5]], tip: [+m[6], +m[7]] });
  for (const m of svg.matchAll(/<line class="(line|guide)" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)) segs.push({ name: m[2], kind: 'edge', cls: m[1], from: num(m[3]), vec: sub(num(m[4]), num(m[3])), tail: [+m[5], +m[6]], tip: [+m[7], +m[8]] });
  const circles: Circle[] = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], c: [+m[2], +m[3]] as Pt }));
  const axes = [...svg.matchAll(/<line class="axis" data-axis="(\w)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ axis: m[1], a: [+m[2], +m[3]] as Pt, b: [+m[4], +m[5]] as Pt }));
  const ticks = [...svg.matchAll(/<line class="tick" data-axis="(\w)" data-n="(\d+)" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ axis: m[1], n: Number(m[2]), c: [(+m[3] + +m[5]) / 2, (+m[4] + +m[6]) / 2] as Pt }));
  const texts = [...svg.matchAll(/<text[^>]*?((?:data-for|data-tick|data-axis-letter)="([^"]*)")[^>]* x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ kind: m[1].split('=')[0], for: m[2], x: +m[3], y: +m[4], anchor: m[5], text: m[6].replace(/<[^>]+>/g, '').replace(/​/g, '').replace(/−/g, '-') }));
  return { segs, circles, axes, ticks, texts };
}
const vb = (svg: string) => { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)!; return [Number(m[1]), Number(m[2])]; };

/** What each picture is meant to show, written here from the page's own numbers (never read from the figure code). */
type Stated = { arrows?: Record<string, V>; froms?: Record<string, V>; guides?: Record<string, [V, V]>; edges?: Record<string, [V, V]>; points?: Record<string, V>; origin?: string; axes?: [number, number, number]; given?: V[]; labels?: string[]; none?: boolean };
const STATED: Record<string, Stated> = {
  'vectors-3d-axes': { axes: [4, 5, 3], points: { P: [3, 4, 2] }, guides: { drop: [[3, 4, 0], [0, 0, 2]], 'to-x': [[3, 4, 0], [0, -4, 0]], 'to-y': [[3, 4, 0], [-3, 0, 0]], 'to-z': [[3, 4, 2], [-3, -4, 0]] }, given: [[3, 4, 2], [3, 4, 0]] },
  'vectors-3d-ijk': { arrows: { i: [1, 0, 0], j: [0, 1, 0], k: [0, 0, 1] }, froms: { i: [0, 0, 0], j: [0, 0, 0], k: [0, 0, 0] }, origin: 'i' },
  'vectors-3d-ijk-sum': { arrows: { 'two-i': [2, 0, 0], 'three-j': [0, 3, 0], 'four-k': [0, 0, 4], v: [2, 3, 4] }, froms: { 'two-i': [0, 0, 0], 'three-j': [2, 0, 0], 'four-k': [2, 3, 0], v: [0, 0, 0] }, origin: 'two-i', given: [[2, 0, 0], [2, 3, 0], [2, 3, 4]] },
  'vectors-3d-add': { axes: [2, 4, 3], arrows: { a: [0, 3, 1], b: [2, 1, 2], sum: [2, 4, 3] }, froms: { a: [0, 0, 0], b: [0, 3, 1], sum: [0, 0, 0] }, given: [[0, 3, 1], [2, 4, 3]] },
  'vectors-3d-scalar': { axes: [2, 5, 4], arrows: { a: [1, 2, 1], 'two-a': [2, 4, 2], 'neg-a': [-1, -2, -1] }, froms: { a: [0, 0, 3], 'two-a': [0, 1, 0], 'neg-a': [2, 3, 3] }, given: [[0, 0, 3], [1, 2, 4], [0, 1, 0], [2, 5, 2], [2, 3, 3], [1, 1, 2]] },
  'vectors-3d-magnitude': { axes: [4, 4, 2], arrows: { a: [4, 4, 2] }, froms: { a: [0, 0, 0] }, guides: { 'x-step': [[0, 0, 0], [4, 0, 0]], 'y-step': [[4, 0, 0], [0, 4, 0]], floor: [[0, 0, 0], [4, 4, 0]], 'z-step': [[4, 4, 0], [0, 0, 2]] }, given: [[4, 4, 2], [4, 0, 0], [4, 4, 0]], labels: ['4', '4', '√32', '2', '|a| = 6'] },
  'vectors-3d-position': { axes: [3, 4, 3], arrows: { a: [1, 3, 3], b: [3, 4, 1], AB: [2, 1, -2] }, froms: { a: [0, 0, 0], b: [0, 0, 0], AB: [1, 3, 3] }, points: { A: [1, 3, 3], B: [3, 4, 1] }, given: [[1, 3, 3], [3, 4, 1]] },
  'vectors-3d-ratio': { axes: [3, 7, 3], arrows: { AP: [-1, 2, 1], PB: [-2, 4, 2] }, froms: { AP: [3, 1, 0], PB: [2, 3, 1] }, points: { A: [3, 1, 0], P: [2, 3, 1], B: [0, 7, 3] }, given: [[3, 1, 0], [2, 3, 1], [0, 7, 3]] },
  'vectors-3d-collinear': { axes: [3, 6, 3], arrows: { AB: [-1, 2, 1], BC: [-2, 4, 2] }, froms: { AB: [3, 0, 0], BC: [2, 2, 1] }, points: { A: [3, 0, 0], B: [2, 2, 1], C: [0, 6, 3] }, given: [[3, 0, 0], [2, 2, 1], [0, 6, 3]] },
  'vectors-3d-cuboid': { arrows: { a: [0, 4, 0], c: [-3, 0, 0], d: [0, 0, 2] }, froms: { a: [0, 0, 0], c: [0, 0, 0], d: [0, 0, 0] }, origin: 'a', points: { O: [0, 0, 0], A: [0, 4, 0], B: [-3, 4, 0], C: [-3, 0, 0], D: [0, 0, 2], E: [0, 4, 2], F: [-3, 4, 2], G: [-3, 0, 2] }, edges: { AB: [[0, 4, 0], [-3, 4, 0]], AE: [[0, 4, 0], [0, 4, 2]], BF: [[-3, 4, 0], [-3, 4, 2]], DE: [[0, 0, 2], [0, 4, 2]], EF: [[0, 4, 2], [-3, 4, 2]], FG: [[-3, 4, 2], [-3, 0, 2]], GD: [[-3, 0, 2], [0, 0, 2]], CB: [[-3, 0, 0], [-3, 4, 0]], CG: [[-3, 0, 0], [-3, 0, 2]] }, none: true },
  'vectors-3d-pyramid': { arrows: { a: [4, 0, 0], c: [0, 4, 0] }, froms: { a: [0, 0, 0], c: [0, 0, 0] }, origin: 'a', guides: { h: [[2, 2, 0], [0, 0, 5]] }, points: { O: [0, 0, 0], A: [4, 0, 0], B: [4, 4, 0], C: [0, 4, 0], V: [2, 2, 5], M: [2, 2, 0] }, edges: { AB: [[4, 0, 0], [4, 4, 0]], CB: [[0, 4, 0], [4, 4, 0]], VA: [[2, 2, 5], [4, 0, 0]], VB: [[2, 2, 5], [4, 4, 0]], VC: [[2, 2, 5], [0, 4, 0]], VO: [[2, 2, 5], [0, 0, 0]] }, given: [[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0], [2, 2, 5], [2, 2, 0]] },
  'vectors-3d-flip': { axes: [4, 7, 4], arrows: { v: [4, 7, 4] }, froms: { v: [0, 0, 0] }, guides: { 'x-step': [[0, 0, 0], [4, 0, 0]], 'y-step': [[4, 0, 0], [0, 7, 0]], 'z-step': [[4, 7, 0], [0, 0, 4]] }, given: [[4, 7, 4]], labels: ['4', 'y', '4', 'length 9'] },
  'vectors-3d-q-read': { axes: [3, 4, 4], points: { P: P_READ }, guides: { drop: [[2, 3, 0], [0, 0, 4]], 'to-x': [[2, 3, 0], [0, -3, 0]], 'to-y': [[2, 3, 0], [-2, 0, 0]], 'to-z': [P_READ, [-2, -3, 0]] } },
  'vectors-3d-q-cuboid': { arrows: { a: [0, 4, 0], c: [-3, 0, 0], d: [0, 0, 2] }, froms: { a: [0, 0, 0], c: [0, 0, 0], d: [0, 0, 0] }, origin: 'a', points: { O: [0, 0, 0], A: [0, 4, 0], B: [-3, 4, 0], C: [-3, 0, 0], D: [0, 0, 2], E: [0, 4, 2], F: [-3, 4, 2], G: [-3, 0, 2] }, edges: { AB: [[0, 4, 0], [-3, 4, 0]], AE: [[0, 4, 0], [0, 4, 2]], BF: [[-3, 4, 0], [-3, 4, 2]], DE: [[0, 0, 2], [0, 4, 2]], EF: [[0, 4, 2], [-3, 4, 2]], FG: [[-3, 4, 2], [-3, 0, 2]], GD: [[-3, 0, 2], [0, 0, 2]], CB: [[-3, 0, 0], [-3, 4, 0]], CG: [[-3, 0, 0], [-3, 0, 2]] }, none: true },
};
const CUBOID_ROUTES: Record<string, { corners: string[]; texts: string[] }> = {
  'vectors-3d-route-of': { corners: ['O', 'A', 'B', 'F'], texts: ['a', 'c', 'd'] },
  'vectors-3d-route-ag': { corners: ['A', 'O', 'C', 'G'], texts: ['-a', 'c', 'd'] },
};
// each route picture is the labelled cuboid with three of its edges walked, and the straight journey from the first corner to the last
for (const [id, { corners, texts }] of Object.entries(CUBOID_ROUTES)) {
  const points = STATED['vectors-3d-cuboid'].points!;
  const steps = [[0, 1], [1, 2], [2, 3], [0, 3]].map(([i, j]) => [corners[i], corners[j]]);
  const walked = steps.slice(0, 3).map((step) => [...step].sort().join());
  const edges = ['OA', 'AB', 'CB', 'OC', 'OD', 'AE', 'BF', 'CG', 'DE', 'EF', 'FG', 'GD'].filter((name) => !walked.includes([...name].sort().join()));
  STATED[id] = {
    points,
    arrows: Object.fromEntries(steps.map(([from, to]) => [from + to, sub(points[to], points[from])])),
    froms: Object.fromEntries(steps.map(([from, to]) => [from + to, points[from]])),
    edges: Object.fromEntries(edges.map((name) => [name, [points[name[0]], points[name[1]]]])),
    origin: id === 'vectors-3d-route-of' ? 'OA' : 'OC',
    labels: texts,
  };
}
const FLAT = 'vectors-3d-angle'; // a flat figure: a right-angled triangle
const FLAT_NEGATIVE = 'vectors-3d-angle-negative'; // the same for a negative x part
const FLAT_LINE = 'vectors-3d-where-c'; // three lines through A and B

/** The picture's basis: where one unit along each axis goes, in pixels, and the pixel of the origin. */
function basis(m: ReturnType<typeof measure>, st: Stated) {
  let origin: Pt;
  const B: Record<string, Pt> = {};
  if (m.axes.length === 3) {
    const o = m.axes[0].a;
    for (const a of m.axes) expect(a.a, 'the three axes meet at one origin').toEqual(o);
    origin = o;
    for (const t of m.ticks.filter((x) => x.n === 1)) B[t.axis] = [t.c[0] - o[0], t.c[1] - o[1]];
  } else {
    // no axes drawn: the arrows along one axis give the basis, and the origin is the tail of the arrow named in the table
    const seg = (n: string) => m.segs.find((s) => s.name === n)!;
    origin = seg(st.origin!).tail;
    for (const s of m.segs) {
      const vec = s.kind === 'edge' ? s.vec : st.arrows?.[s.name] ?? st.guides?.[s.name]?.[1] ?? s.vec;
      const nz = vec.map((x, i) => [x, i] as const).filter(([x]) => x !== 0);
      if (nz.length === 1) { const [x, i] = nz[0]; B['xyz'[i]] ??= [(s.tip[0] - s.tail[0]) / x, (s.tip[1] - s.tail[1]) / x]; }
    }
  }
  return { origin, B, at: (p: V): Pt => [origin[0] + p[0] * B.x[0] + p[1] * B.y[0] + p[2] * B.z[0], origin[1] + p[0] * B.x[1] + p[1] * B.y[1] + p[2] * B.z[1]] };
}

test('every picture of space follows the drawing rule, and every arrow, guide, edge and point is where the numbers say', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  expect(Object.keys(FIGURES).sort()).toEqual([...Object.keys(STATED), FLAT, FLAT_NEGATIVE, FLAT_LINE].sort());
  const problems: string[] = [];
  let items = 0;
  const near = (a: Pt, b: Pt, tol = 0.8) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;
  for (const [id, st] of Object.entries(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const m = measure(svg);
    const { origin, B, at } = basis(m, st);
    expect(Object.keys(B).sort(), `${id}: a basis for each axis`).toEqual(['x', 'y', 'z']);
    const U = B.y[0];
    // the rule: y goes right, z goes up the page, x goes down and to the left at 45 degrees and 0.6 of the length
    if (Math.abs(B.y[1]) > 0.05 || Math.abs(B.z[0]) > 0.05 || Math.abs(B.z[1] + U) > 0.05) problems.push(`${id}: y must go right and z straight up by the same length (${B.y}, ${B.z})`);
    if (Math.abs(B.x[0] + S * U) > 0.06 * U / 10 + 0.6 || Math.abs(B.x[1] - S * U) > 0.6) problems.push(`${id}: x must go down and to the left at 0.6 of the length (${B.x}, expected ${(-S * U).toFixed(2)}, ${(S * U).toFixed(2)})`);
    expect(U, `${id}: a sensible scale`).toBeGreaterThan(35);
    // the axes: the right number of ticks, each at the right place, and the axes are long enough
    if (st.axes) {
      for (const [k, name] of ['x', 'y', 'z'].entries()) {
        const ts = m.ticks.filter((t) => t.axis === name).sort((a, b) => a.n - b.n);
        expect(ts.map((t) => t.n), `${id}: ticks on the ${name}-axis`).toEqual(Array.from({ length: st.axes[k] }, (_, i) => i + 1));
        for (const t of ts) { const p = [0, 0, 0]; p[k] = t.n; if (!near(t.c, at(p), 0.3)) problems.push(`${id}: the tick ${t.n} on the ${name}-axis is at the wrong place`); }
        const ax = m.axes.find((a) => a.axis === name)!;
        const p = [0, 0, 0]; p[k] = st.axes[k];
        const needed = Math.hypot(at(p)[0] - origin[0], at(p)[1] - origin[1]);
        if (Math.hypot(ax.b[0] - origin[0], ax.b[1] - origin[1]) < needed) problems.push(`${id}: the ${name}-axis is shorter than its last tick`);
      }
    } else expect(m.axes.length, `${id}: no axes`).toBe(0);
    // arrows: tail and tip by the stated vector, and from where it is stated
    expect(m.segs.filter((s) => s.kind === 'vec').map((s) => s.name).sort(), `${id}: arrows`).toEqual(Object.keys(st.arrows ?? {}).sort());
    for (const s of m.segs.filter((x) => x.kind === 'vec')) {
      items += 1;
      const want = st.arrows![s.name];
      const from = st.froms![s.name];
      if (s.vec.join() !== want.join() || s.from.join() !== from.join()) problems.push(`${id}/${s.name}: data attributes ${s.from} + ${s.vec} are not ${from} + ${want}`);
      if (!near(s.tail, at(from))) problems.push(`${id}/${s.name}: tail drawn at ${s.tail} not at ${at(from)} for ${from}`);
      if (!near(s.tip, at(add(from, want)))) problems.push(`${id}/${s.name}: tip drawn at ${s.tip} not at ${at(add(from, want))} for ${add(from, want)}`);
    }
    // guides and edges
    for (const kind of ['guide', 'edge'] as const) {
      const table = kind === 'guide' ? st.guides ?? {} : st.edges ?? {};
      const got = m.segs.filter((s) => s.kind === kind);
      expect(got.map((s) => s.name).sort(), `${id}: ${kind}s`).toEqual(Object.keys(table).sort());
      for (const s of got) {
        items += 1;
        const [from, second] = table[s.name];
        const to = kind === 'guide' ? add(from, second) : second;
        if (!near(s.tail, at(from)) || !near(s.tip, at(to))) problems.push(`${id}/${s.name}: ${kind} drawn from ${s.tail} to ${s.tip}, expected ${at(from)} to ${at(to)}`);
      }
    }
    // points
    expect(m.circles.map((c) => c.name).sort(), `${id}: points`).toEqual(Object.keys(st.points ?? {}).sort());
    for (const c of m.circles) { items += 1; const p = st.points![c.name]; if (!near(c.c, at(p))) problems.push(`${id}/${c.name}: drawn at ${c.c} not at ${at(p)} for ${p}`); }
    // the marked points that end an arrow or an edge are where that arrow or edge ends
    for (const c of m.circles) for (const s of m.segs) { const p = st.points![c.name]; if (s.kind === 'vec' && st.froms![s.name].join() === p.join() && !near(s.tail, c.c)) problems.push(`${id}/${c.name}: not at the tail of ${s.name}`); }
  }
  expect(items).toBeGreaterThan(100);
  expect(problems).toEqual([]);
});

test('the pictures show the facts the page states: sums, multiples, midpoints, the pyramid and the cuboid', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const F = FIGURES as Record<string, () => string>;
  const fig = (id: string) => { const m = measure(F[id]()); const b = basis(m, STATED[id]); return { m, ...b, seg: (n: string) => m.segs.find((s) => s.name === n)!, circle: (n: string) => m.circles.find((c) => c.name === n)!.c }; };
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const d = (s: Seg): Pt => [s.tip[0] - s.tail[0], s.tip[1] - s.tail[1]];
  const f1 = fig('vectors-3d-add'); // head to tail, and the sum joins the two ends
  expect(dist(f1.seg('b').tail, f1.seg('a').tip)).toBeLessThan(0.8);
  expect(dist(f1.seg('sum').tip, f1.seg('b').tip)).toBeLessThan(0.8);
  expect(dist(f1.seg('sum').tail, f1.seg('a').tail)).toBeLessThan(0.8);
  expect(dist(d(f1.seg('sum')), [d(f1.seg('a'))[0] + d(f1.seg('b'))[0], d(f1.seg('a'))[1] + d(f1.seg('b'))[1]])).toBeLessThan(1.2);
  const f2 = fig('vectors-3d-scalar'); // parallel arrows: 2a is twice a, minus a is the opposite
  expect(dist(d(f2.seg('two-a')), [2 * d(f2.seg('a'))[0], 2 * d(f2.seg('a'))[1]])).toBeLessThan(1.2);
  expect(dist(d(f2.seg('neg-a')), [-d(f2.seg('a'))[0], -d(f2.seg('a'))[1]])).toBeLessThan(1.2);
  const f3 = fig('vectors-3d-ijk-sum'); // the three steps join head to tail and add to v
  expect(dist(f3.seg('three-j').tail, f3.seg('two-i').tip)).toBeLessThan(0.8);
  expect(dist(f3.seg('four-k').tail, f3.seg('three-j').tip)).toBeLessThan(0.8);
  expect(dist(f3.seg('four-k').tip, f3.seg('v').tip)).toBeLessThan(0.8);
  const f4 = fig('vectors-3d-position'); // AB goes from the tip of a to the tip of b
  expect(dist(f4.seg('AB').tail, f4.seg('a').tip)).toBeLessThan(0.8);
  expect(dist(f4.seg('AB').tip, f4.seg('b').tip)).toBeLessThan(0.8);
  const f5 = fig('vectors-3d-ratio'); // P divides AB as 1 : 2: PB is twice AP, and P is the tip of AP
  expect(dist(f5.seg('PB').tail, f5.seg('AP').tip)).toBeLessThan(0.8);
  expect(dist(d(f5.seg('PB')), [2 * d(f5.seg('AP'))[0], 2 * d(f5.seg('AP'))[1]])).toBeLessThan(1.2);
  const f6 = fig('vectors-3d-collinear'); // the three points are on one line: BC is twice AB
  expect(dist(f6.seg('BC').tail, f6.seg('AB').tip)).toBeLessThan(0.8);
  expect(dist(d(f6.seg('BC')), [2 * d(f6.seg('AB'))[0], 2 * d(f6.seg('AB'))[1]])).toBeLessThan(1.2);
  const f7 = fig('vectors-3d-pyramid'); // the height guide stands on the middle of the base: above the midpoint of OB, which is the midpoint of AC
  const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  expect(dist(f7.seg('h').tail, mid(f7.circle('O'), f7.circle('B')))).toBeLessThan(0.8);
  expect(dist(f7.seg('h').tail, mid(f7.circle('A'), f7.circle('C')))).toBeLessThan(0.8);
  expect(dist(f7.seg('h').tip, f7.circle('V'))).toBeLessThan(0.8);
  const f8 = fig('vectors-3d-cuboid'); // opposite edges of a cuboid are equal vectors on the picture
  expect(dist(d(f8.seg('AB')), [-d(f8.seg('a'))[0] * 0 + d(f8.seg('c'))[0], d(f8.seg('c'))[1]])).toBeLessThan(1.2);
  expect(dist(d(f8.seg('DE')), d(f8.seg('a')))).toBeLessThan(1.2);
  expect(dist(d(f8.seg('AE')), d(f8.seg('d')))).toBeLessThan(1.2);
  expect(dist(d(f8.seg('CG')), d(f8.seg('d')))).toBeLessThan(1.2);
  // the cuboid's hidden corner is C, and exactly the edges at C (other than the arrow c) are dashed
  const svg = F['vectors-3d-cuboid']();
  expect([...svg.matchAll(/<line class="guide" data-edge="(\w+)"/g)].map((x) => x[1]).sort()).toEqual(['CB', 'CG']);
});

test('the flat triangle for the angle with the x-axis is the right-angled triangle 2, root 5, 3 with the angle at O', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const svg = (FIGURES as Record<string, () => string>)[FLAT]();
  const seg = (n: string) => { const m = new RegExp(`data-seg="${n}" x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"`).exec(svg)!; return { a: [+m[1], +m[2]] as Pt, b: [+m[3], +m[4]] as Pt }; };
  const OF = seg('OF');
  const FP = seg('FP');
  const circles = Object.fromEntries([...svg.matchAll(/<circle class="pt" data-name="(\w)" cx="([\d.-]+)" cy="([\d.-]+)"/g)].map((m) => [m[1], [+m[2], +m[3]] as Pt]));
  const unit = Math.hypot(OF.b[0] - OF.a[0], OF.b[1] - OF.a[1]) / 2; // OF is 2 long
  const len = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]) / unit;
  expect(len(circles.O, circles.F)).toBeCloseTo(2, 2);
  expect(len(circles.F, circles.P)).toBeCloseTo(Math.sqrt(5), 2);
  expect(len(circles.O, circles.P)).toBeCloseTo(3, 2);
  // the right angle is at F: OF along the x-axis (flat), FP upright
  expect(FP.b[0] - FP.a[0]).toBeCloseTo(0, 6);
  expect(OF.b[1] - OF.a[1]).toBeCloseTo(0, 6);
  expect(circles.P[1]).toBeLessThan(circles.F[1]);
  // the angle at O is cos^-1(2/3), and the arc is drawn between the x-axis and the vector, centred on O
  const ang = deg(Math.atan2(circles.O[1] - circles.P[1], circles.P[0] - circles.O[0]));
  expect(ang).toBeCloseTo(deg(Math.acos(2 / 3)), 2);
  const arc = /data-seg="arc" d="([^"]*)"/.exec(svg)![1];
  const pts = [...arc.matchAll(/(?:M|L)([\d.-]+) ([\d.-]+)/g)].map((m) => [+m[1], +m[2]] as Pt);
  const radii = pts.map((p) => Math.hypot(p[0] - circles.O[0], p[1] - circles.O[1]));
  expect(Math.max(...radii) - Math.min(...radii)).toBeLessThan(0.3);
  expect(pts[0][1]).toBeCloseTo(circles.O[1], 0);
  expect(deg(Math.atan2(circles.O[1] - pts[pts.length - 1][1], pts[pts.length - 1][0] - circles.O[0]))).toBeCloseTo(ang, 0);
  // the labels: 2 on OF, root 5 on FP, 3 on OP, alpha in the angle, and each is nearer its own side than any other
  const labels = [...svg.matchAll(/<text[^>]*data-for="(\w+)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([^<]*)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5] }));
  expect(Object.fromEntries(labels.map((l) => [l.for, l.text]))).toEqual({ arc: 'α', OF: '2', FP: '√5', OP: '3', O: 'O', F: 'F', P: 'P' });
  const side = (n: string) => (n === 'OF' ? [circles.O, circles.F] : n === 'FP' ? [circles.F, circles.P] : [circles.O, circles.P]);
  const toSeg = (px: number, py: number, [a, b]: Pt[]) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)); };
  for (const l of labels.filter((x) => ['OF', 'FP', 'OP'].includes(x.for))) {
    const w = l.text.length * 13;
    const cx = l.x + (l.anchor === 'start' ? w / 2 : l.anchor === 'end' ? -w / 2 : 0);
    const cy = l.y - 8;
    const mine = toSeg(cx, cy, side(l.for));
    for (const other of ['OF', 'FP', 'OP'].filter((n) => n !== l.for)) expect(toSeg(cx, cy, side(other)), `label ${l.text} is nearer ${l.for} than ${other}`).toBeGreaterThan(mine);
    expect(mine, `label ${l.text} is clear of its side`).toBeGreaterThan(8);
  }
  // each point label is nearest its own point
  for (const l of labels.filter((x) => ['O', 'F', 'P'].includes(x.for))) {
    const cx = l.x + (l.anchor === 'start' ? 7 : l.anchor === 'end' ? -7 : 0);
    const d = (n: string) => Math.hypot(cx - circles[n][0], l.y - 8 - circles[n][1]);
    for (const other of ['O', 'F', 'P'].filter((n) => n !== l.for)) expect(d(other)).toBeGreaterThan(d(l.for));
  }
  const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)![1];
  for (const needle of ['OF lies along the x-axis and has length 2', 'root 5', '(2, 2, 1)', 'has length 3', 'angle alpha at O', 'drawn flat']) expect(desc, needle).toContain(needle);
});

const flatCircles = (svg: string): Record<string, Pt> => Object.fromEntries([...svg.matchAll(/<circle class="pt" data-name="(\w+)" cx="([\d.-]+)" cy="([\d.-]+)"/g)].map((m) => [m[1], [+m[2], +m[3]] as Pt]));

test('the triangle for a negative part: F is 1 along the negative x-axis, OP is 3 long, and the two angles at O add to 180 degrees', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const svg = (FIGURES as Record<string, () => string>)[FLAT_NEGATIVE]();
  const { O, F, P } = flatCircles(svg);
  const unit = O[0] - F[0]; // OF is 1 long, to the left
  expect(unit).toBeGreaterThan(0);
  expect(F[1]).toBeCloseTo(O[1], 6);
  expect(P[0]).toBeCloseTo(F[0], 6);
  expect(Math.hypot(P[0] - O[0], P[1] - O[1]) / unit).toBeCloseTo(mag([-1, 2, 2]), 2);
  // each arc is a circle about O, and turns through the angle it is labelled with
  const turned = (name: string) => {
    const pts = [...new RegExp(`data-seg="${name}" d="([^"]*)"`).exec(svg)![1].matchAll(/([\d.-]+) ([\d.-]+)/g)].map((m) => [+m[1] - O[0], O[1] - +m[2]]);
    const radii = pts.map(([x, y]) => Math.hypot(x, y));
    expect(Math.max(...radii) - Math.min(...radii), name).toBeLessThan(0.3);
    const angle = ([x, y]: number[]) => deg(Math.atan2(Math.max(y, 0), x));
    return [angle(pts[0]), angle(pts[pts.length - 1])];
  };
  const [alphaFrom, alphaTo] = turned('arc');
  const [acuteFrom, acuteTo] = turned('acute-arc');
  expect(alphaFrom).toBeCloseTo(0, 1);
  expect(alphaTo).toBeCloseTo(109.5, 0);
  expect(acuteFrom).toBeCloseTo(alphaTo, 0);
  expect(acuteTo).toBeCloseTo(180, 1);
  expect(svg).toContain(`>${(180 - deg(Math.acos(-1 / 3))).toFixed(1)}\u00b0<`);
});

test('the three lines through A and B have C at s times AB from A, and the words agree with the picture', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const svg = (FIGURES as Record<string, () => string>)[FLAT_LINE]();
  const dots = flatCircles(svg);
  const words = [...svg.matchAll(/<text class="svg-t alt"[^>]*>s = ([^:]+): C is ([^<]*)</g)].map((m) => ({ s: Number(m[1].replace('\u2212', '-')), where: m[2] }));
  expect(words).toEqual([{ s: 0.5, where: 'between A and B' }, { s: 2, where: 'beyond B' }, { s: -1, where: 'on the other side of A' }]);
  words.forEach(({ s }, i) => {
    const [a, b, c] = ['A', 'B', 'C'].map((name) => dots[`${name}${i}`]);
    expect(new Set([a[1], b[1], c[1]]).size, `s = ${s}: one line`).toBe(1);
    expect((c[0] - a[0]) / (b[0] - a[0]), `s = ${s}`).toBeCloseTo(s, 6);
  });
});

/** A label's box on the page, as the placement code makes it: 13px a letter, from 26px above its baseline to 8px below. */
function boxOf(t: { x: number; y: number; anchor: string; text: string }) {
  const w = t.text.length * 13;
  const x0 = t.anchor === 'start' ? t.x : t.anchor === 'end' ? t.x - w : t.x - w / 2;
  return { x0, x1: x0 + w, y0: t.y - 26, y1: t.y + 8, cx: x0 + w / 2, cy: t.y - 8 };
}
const segDist = (qx: number, qy: number, a: Pt, b: Pt) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((qx - a[0]) * dx + (qy - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(qx - (a[0] + t * dx), qy - (a[1] + t * dy)); };

test('every label is nearest its own point or line, clear of every line and marker, 4px clear of every other label, and inside the picture', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, st] of Object.entries(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const m = measure(svg);
    const [W, H] = vb(svg);
    const own = m.texts.filter((t) => t.kind === 'data-for');
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const t of m.texts) {
      const b = boxOf(t);
      boxes.push({ name: t.text, ...b });
      if (b.x0 < 0 || b.x1 > W || b.y0 < 0 || b.y1 > H) problems.push(`${id}: label "${t.text}" leaves the picture`);
    }
    for (const t of own) {
      labelled += 1;
      const b = boxOf(t);
      const item = m.circles.find((c) => c.name === t.for) ?? m.segs.find((s) => s.name === t.for);
      if (!item) { problems.push(`${id}: label "${t.text}" names no item "${t.for}"`); continue; }
      const isPoint = 'c' in item;
      const dist = (it: Circle | Seg) => ('c' in it ? Math.hypot(b.cx - it.c[0], b.cy - it.c[1]) : segDist(b.cx, b.cy, it.tail, it.tip));
      const rivals = isPoint ? m.circles : m.segs.filter((s) => own.some((o) => o.for === s.name));
      for (const other of rivals) if (other !== item && dist(other) < dist(item) + 2) problems.push(`${id}: label "${t.text}" is ${Math.round(dist(other))}px from "${other.name}" but ${Math.round(dist(item))}px from its own "${t.for}"`);
      // clear of every drawn line (the box, with a 5px margin) and every marker (14px)
      for (const s of m.segs) {
        const n = Math.ceil(Math.hypot(s.tip[0] - s.tail[0], s.tip[1] - s.tail[1]) / 4);
        for (let i = 0; i <= n; i += 1) { const x = s.tail[0] + ((s.tip[0] - s.tail[0]) * i) / n; const y = s.tail[1] + ((s.tip[1] - s.tail[1]) * i) / n; if (x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3) { problems.push(`${id}: label "${t.text}" sits on "${s.name}"`); break; } }
      }
      for (const a of m.axes) { for (let i = 0; i <= 80; i += 1) { const x = a.a[0] + ((a.b[0] - a.a[0]) * i) / 80; const y = a.a[1] + ((a.b[1] - a.a[1]) * i) / 80; if (x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3) { problems.push(`${id}: label "${t.text}" sits on the ${a.axis}-axis`); break; } } }
      for (const c of m.circles) if (c.name !== t.for && c.c[0] > b.x0 - 12 && c.c[0] < b.x1 + 12 && c.c[1] > b.y0 - 12 && c.c[1] < b.y1 + 12) problems.push(`${id}: label "${t.text}" covers the point "${c.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const c = boxes[j];
      if (Math.max(a.x0 - c.x1, c.x0 - a.x1) < 4 && Math.max(a.y0 - c.y1, c.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${c.name}" are closer than 4px`);
    }
    // every marked point has its label, and the labels that the table lists are on the picture
    for (const name of Object.keys(st.points ?? {})) if (!own.some((t) => t.for === name)) problems.push(`${id}: point "${name}" has no label`);
    if (st.labels) expect(own.filter((t) => m.segs.some((s) => s.name === t.for)).map((t) => t.text).sort(), `${id}: guide and arrow labels`).toEqual([...st.labels].sort());
    // the axis letters are the ones named
    const letters = m.texts.filter((t) => t.kind === 'data-axis-letter').map((t) => t.for).sort();
    expect(letters, `${id}: axis letters`).toEqual(st.axes ? ['x', 'y', 'z'] : []);
    // tick numbers are the whole numbers 1, 2, 3 ... on the axis they stand beside
    for (const t of m.texts.filter((x) => x.kind === 'data-tick')) expect(t.text, `${id}: tick ${t.for}`).toBe(t.for.slice(1));
  }
  expect(labelled).toBeGreaterThan(60);
  expect(problems).toEqual([]);
});

test('a point label that has coordinates says its own coordinates, and every description states every given coordinate', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const problems: string[] = [];
  for (const [id, st] of Object.entries(STATED)) {
    const svg = (FIGURES as Record<string, () => string>)[id]();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const p of st.given ?? []) if (!desc.includes(`(${p.join(', ')})`)) problems.push(`${id}: the description does not name (${p.join(', ')})`);
    for (const [n, p] of Object.entries(st.points ?? {})) {
      const label = measure(svg).texts.find((t) => t.for === n)!.text;
      if (/\d/.test(label) && label !== `${n} (${p.join(', ')})`.replace(/-/g, '-')) problems.push(`${id}: the label "${label}" is not ${n} at (${p.join(', ')})`);
    }
    if (desc.length < 80 || title.length < 20) problems.push(`${id}: the title or description is too short`);
    if (id.includes('-q-')) {
      expect(desc, id).not.toMatch(/\(\s*-?\d+\s*,\s*-?\d+\s*,\s*-?\d+\s*\)/);
      expect(`${title} ${desc}`, id).not.toMatch(/\b2, 3, 4\b|P is at|coordinates of P/);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  // the cuboid pictures are drawn with O at the front, so their descriptions say that and give the lengths only where the page does
  const cub = /<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGURES as Record<string, () => string>)['vectors-3d-cuboid']())![1];
  for (const needle of ['OA is 4 long', 'OC is 3 long', 'OD is 2 long', 'The corner C is hidden at the back']) expect(cub, needle).toContain(needle);
  expect(/<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGURES as Record<string, () => string>)['vectors-3d-q-cuboid']())![1]).not.toMatch(/\d+ long/);
  // the unit vectors figure is described by what each arrow does
  const ijkDesc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGURES as Record<string, () => string>)['vectors-3d-ijk']())![1];
  for (const needle of ['(0, 0, 0)', 'i goes 1 along the x-axis', 'j goes 1 along the y-axis', 'k goes 1 along the z-axis']) expect(ijkDesc, needle).toContain(needle);
  expect(problems).toEqual([]);
  // the vector the magnitude figure draws has the magnitude its label says, and the floor line is root 32
  expect(mag([4, 4, 2])).toBe(6);
  expect(Math.round(mag([4, 4, 0]) ** 2)).toBe(32);
});

test('at 320px every figure label is at least 12px tall and 2px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/vectors-3d.html');
  const result = await page.evaluate(() => {
    const small: string[] = [];
    const close: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (const t of texts) if (t.b.height > 0 && t.b.height < 12) small.push(`${t.s} ${t.b.height.toFixed(1)}`);
      for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
        const a = texts[i].b;
        const b = texts[j].b;
        if (Math.max(a.left - b.right, b.left - a.right) < 2 && Math.max(a.top - b.bottom, b.top - a.bottom) < 2) close.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
      }
    }
    return { small, close, n: document.querySelectorAll('main svg.graph-svg').length };
  });
  expect(result.n).toBe(19);
  expect(result.small).toEqual([]);
  expect(result.close).toEqual([]);
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(19);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/vectors-3d.html');
  const outside = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const v = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
      for (const t of svg.querySelectorAll('text')) {
        const b = (t as SVGGraphicsElement).getBBox();
        if (b.x < v[0] - 0.5 || b.y < v[1] - 0.5 || b.x + b.width > v[2] + 0.5 || b.y + b.height > v[3] + 0.5) out.push(`${svg.querySelector('title')?.textContent}: "${t.textContent}"`);
      }
    }
    return out;
  });
  expect(outside).toEqual([]);
});

// ---------- the page as a whole ----------
test('the page keeps to its scope: no scalar product, vector product, vector equation of a line or plane, or Further Maths content in the lessons', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ').replace('It works in space because every triangle lies in one flat plane. You do not need the scalar product.', ' '));
  expect(text).not.toMatch(/scalar product|dot product|cross product|vector product|vector equation|equation of a (?:line|plane)|Further/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  // the hero and the closing paragraph name the Further Maths ideas this leads to, and nothing else does
  expect(plain(/<p class="where-use">[\s\S]*?<\/p>/.exec(SOURCE)![0])).toContain('scalar product');
});

test('the page has six numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((s) => /<h2>([^<]*)<\/h2>/.exec(s)![1])).toEqual(['1. Points and vectors in three dimensions', '2. Adding vectors and multiplying by a number', '3. Magnitude, unit vectors and direction', '4. Position vectors, distance and ratio', '5. Collinear points and parallelograms', '6. Triangles, solids and vectors in context']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(2);
  }
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(8);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps the direct prerequisite with a link, the first Key box builds on it, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; title: string }[]).find((x) => x.id === 'vectors-3d')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['vectors-2d']);
  expect(t.title).toBe('Vectors in three dimensions');
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect(key).toContain('href="vectors-2d.html"');
  expect(key).toContain('builds on');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
  expect(plain(/<h2>Where this goes next<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(SOURCE)![1])).toMatch(/Further Pure[\s\S]*university/);
});

test('the page has at least 55 questions, one ladder and one solution on each, and an exam section with mixed-area questions', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.split('<div class="solution">')[0], q.plain.slice(0, 40)).toContain('class="ladder"');
    expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBeGreaterThanOrEqual(5);
  const text = plain(exam);
  // questions that also use another area: quadratics (t^2-2t-8), trigonometry (tan), mechanics in context (forces)
  for (const area of [/t\^2-2t-8=0/, /tan\^\(-1\)/, /equilibrium/, /Find the angle between the diagonal/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(10); // nine, and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string; def: string }>((GLOSSARY as { id: string; level: string; strand: string; def: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'vectors-3d')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['three-d-axes', 'ijk-notation', 'distance-in-3d', 'space-diagonal', 'direction-angle']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-vectors'); expect(t.words, id).toContain(id); }
  expect(ids.get('direction-angle')!.def).toContain('Not needed for the OCR A specification');
  expect(t.words.length).toBeGreaterThan(8);
});

test('the formula is marked Learn, the board note names OCR A, and the direction questions carry the flag', () => {
  const text = plain(SOURCE);
  expect(text).not.toContain('all the boards');
  expect(text).toContain('Five reminders.');
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it.');
  expect(text).toContain('the magnitude of a vector in three dimensions. [Learn]');
  expect(text).toContain('[Not needed for OCR A]');
  expect((SOURCE.match(/<b>\[Not needed for OCR A\]<\/b> Find the angle/g) ?? []).length).toBe(2);
  expect(SOURCE).toContain('<b>[Not needed for OCR A]</b> OCR A does not ask for the direction of a three-dimensional vector, so you can skip this part if that is your board.');
  // the Extra is labelled and says it is not needed for any exam
  expect(text).toContain('Extra (not needed for any exam).');
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const q of questions().filter((x) => x.type === 'mc')) {
    for (const m of q.block.matchAll(/<li(?: data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)) {
      expect(m[1], q.plain.slice(0, 40)).not.toMatch(/\{m:|\{md:/);
      expect(m[1], q.plain.slice(0, 40)).not.toMatch(/\b(?:over|root \d)\b/);
    }
  }
});

test('no slip leaves a hint or message that gives the answer to another question: every wrong-answer message is one to three short sentences', () => {
  for (const q of questions()) for (const w of q.wrongs) {
    const text = plain(w.text);
    expect(text.length, `${q.plain.slice(0, 40)} -> ${text.slice(0, 40)}`).toBeLessThan(260);
  }
});

// ---------- review additions ----------
test('a vector key accepts both the column form and the i, j, k form, except the two conversion questions', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const conversions = ['Write col(2, -3, 5) in i, j, k notation', 'Write 3i-2k as a column vector', 'Write down the coordinates of the point P shown'];
  let checked = 0;
  for (const q of questions()) {
    if (q.answers.length === 0 || conversions.some((c) => q.plain.includes(c))) continue;
    const key = q.answers[0].replace(/\s+/g, '');
    if (/^\(?-?[\d./]+(?:,-?[\d./]+){2}\)?$/.test(key)) {
      checked += 1;
      expect(matches(combo(canon(key), ['i', 'j', 'k']), q.answers, q.mode), `${q.plain.slice(0, 50)}: the i, j, k form of ${key}`).toBe(true);
    } else if (/[ijk]/.test(key) && /^[-+\d./ijk]+$/.test(key) && /k/.test(key)) {
      checked += 1;
      expect(matches(tri(canon(key)), q.answers, q.mode), `${q.plain.slice(0, 50)}: the column form of ${key}`).toBe(true);
    }
  }
  expect(checked).toBeGreaterThanOrEqual(19);
});

test('units, "6root2" and a plus or minus sign are accepted where they are meant to be', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => qs.find((x) => x.plain.includes(find))!;
  const accept = (find: string, typings: string[]) => { for (const t of typings) expect(matches(t, q(find).answers, q(find).mode), `"${t}" for ${find}`).toBe(true); };
  accept('magnitude of the resultant force, in newtons', ['6', '6 N', '6N']);
  accept('Find its speed in m/s', ['7', '7 m/s', '7ms^-1', '7 ms^-1', '7ms-1']);
  accept('Find the exact magnitude of F_3', ['sqrt(14)', 'sqrt(14) N', 'sqrt(14)N', '√14 N']);
  accept('Write sqrt(72) in the form', ['6root2', '6 root 2']);
  accept('Solve x^2=49', ['±7', '+-7']);
});

test('in every "Now you finish it" step, no blank\'s answer is printed in the maths of the same step', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(7);
  let steps = 0;
  for (const box of faded) {
    for (const li of box.split(/<li>/).slice(1).map((x) => x.split('</li>')[0])) {
      const keys = [...li.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
      if (keys.length === 0) continue;
      steps += 1;
      const maths = [...li.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1].replace(/frac\((-?\d+), (\d+)\)/g, '$1/$2')).join(' ');
      for (const key of keys) {
        const re = new RegExp(`(^|[^\\d./])${key.replace(/[./^]/g, '\\$&')}($|[^\\d./])`);
        expect(re.test(maths), `the key ${key} is printed in: ${maths}`).toBe(false);
      }
    }
  }
  expect(steps).toBeGreaterThanOrEqual(12);
});

test('in every magnitude question neither the signed sum of the parts nor the sum of their sizes is the key', () => {
  const cases: [string, V][] = [['Find the magnitude of col(-6, 8)', [-6, 8]], ['Find the magnitude of col(2, 3, 6)', [2, 3, 6]], ['exact magnitude of 3i-j+5k', [3, -1, 5]], ['Find |a| when a = 2i - 7j + 4k', [2, -7, 4]], ['distance between P (-1, 2, 5)', [4, -4, 2]], ['exact length of AB, where A is (1, 1, 1)', [3, 2, -2]], ['exact length of the edge VA', [2, -2, -5]], ['magnitude of the resultant force', [2, 4, 4]], ['Find its speed in m/s', [6, 2, -3]], ['find |a + b|', [1, 7, 1]], ['Find |vec(OM)|', [4, 1, 1]], ['Find the exact value of |p + 2q|', [4, 5, 0]], ['Find the exact magnitude of F_3', [-1, -3, 2]]];
  for (const [find, v] of cases) {
    const q = questions().find((x) => x.plain.includes(find))!;
    const key = canon(q.answers[0])[0];
    expect(close(key, mag(v), 1e-2), find).toBe(true);
    expect(close(key, v.reduce((a, b) => a + b, 0), 1e-2), `${find}: the signed sum is the key`).toBe(false);
    expect(close(key, v.reduce((a, b) => a + Math.abs(b), 0), 1e-2), `${find}: the sum of sizes is the key`).toBe(false);
  }
});

test('every exact square-root key has its 3 significant figure decimal among the slips', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  let n = 0;
  for (const q of questions()) {
    if (!/sqrt/.test(q.answers[0] ?? '') || q.type === 'mc') continue;
    n += 1;
    const dec = sig3(canon(q.answers[0])[0]);
    expect(q.wrongs.some((w) => matches(dec, w.values, q.mode)), `${q.plain.slice(0, 50)}: ${dec}`).toBe(true);
    expect(matches(dec, q.answers, q.mode), `${dec} must not be accepted`).toBe(false);
  }
  expect(n).toBe(7); // six, and the spider's path in "Push it!"
});

test('every edge and arrow that is hidden behind its solid is dashed, and every other one is solid (the viewing direction follows from the drawing rule)', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  // the picture is an orthogonal view along the direction that the drawing rule sends to a point: (x, y, z) with y = S x and z = S x
  const view: V = [1, S, S];
  const solids: Record<string, string[][]> = {
    'vectors-3d-cuboid': [['O', 'A', 'B', 'C'], ['D', 'E', 'F', 'G'], ['O', 'A', 'E', 'D'], ['C', 'B', 'F', 'G'], ['O', 'C', 'G', 'D'], ['A', 'B', 'F', 'E']],
    'vectors-3d-q-cuboid': [['O', 'A', 'B', 'C'], ['D', 'E', 'F', 'G'], ['O', 'A', 'E', 'D'], ['C', 'B', 'F', 'G'], ['O', 'C', 'G', 'D'], ['A', 'B', 'F', 'E']],
    'vectors-3d-pyramid': [['O', 'A', 'B', 'C'], ['O', 'A', 'V'], ['A', 'B', 'V'], ['B', 'C', 'V'], ['C', 'O', 'V']],
  };
  const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let checked = 0;
  let dashed = 0;
  for (const [id, faces] of Object.entries(solids)) {
    const pts = STATED[id].points!;
    const names = Object.keys(pts);
    const centre = mul(1 / names.length, names.reduce((acc, n) => add(acc, pts[n]), [0, 0, 0]));
    const visible = faces.map((f) => {
      const [p0, p1, p2] = f.map((n) => pts[n]);
      let normal = cross(sub(p1, p0), sub(p2, p0));
      if (dot(normal, sub(p0, centre)) < 0) normal = mul(-1, normal); // point it away from the inside
      expect(Math.abs(dot(normal, view)), `${id}: a face edge-on`).toBeGreaterThan(1e-6);
      return dot(normal, view) > 0;
    });
    const hiddenEdge = (a: string, b: string) => faces.every((f, i) => !(f.includes(a) && f.includes(b)) || !visible[i]);
    const nameAt = (v: V) => names.find((n) => pts[n].join() === v.join())!;
    const svg = (FIGURES as Record<string, () => string>)[id]();
    for (const sg of measure(svg).segs.filter((x) => x.kind === 'edge' || x.kind === 'vec')) {
      const a = nameAt(sg.from);
      const b = nameAt(add(sg.from, sg.vec));
      checked += 1;
      const isDashed = sg.cls === 'guide' || sg.cls === 'curve-b';
      if (isDashed) dashed += 1;
      expect(isDashed, `${id}: ${a}${b} is ${hiddenEdge(a, b) ? 'hidden, so it must be dashed' : 'visible, so it must be solid'}`).toBe(hiddenEdge(a, b));
    }
  }
  expect(checked).toBeGreaterThan(25);
  expect(dashed).toBe(3 + 3 + 3); // the cuboids: CB, CG and the arrow c. the pyramid: VO and the arrows a and c
});

// Brackets on every trig function (spec 3.3, B5). The page source and the figures' text write each sin, cos, tan, sec,
// cosec, cot and their arc forms with its angle in brackets, so cos(alpha) and tan(theta) are never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/vectors-3d.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('vectors-3d.html');

test('"Push it!": 30 vectors with whole-number parts have magnitude 3, and the spider walks sqrt(74) cm', async () => {
  const vectors: number[][] = [];
  for (let p = -3; p <= 3; p += 1) for (let q = -3; q <= 3; q += 1) for (let r = -3; r <= 3; r += 1) if (p * p + q * q + r * r === 9) vectors.push([p, q, r]);
  const alongAnAxis = vectors.filter((v) => v.filter((part) => part !== 0).length === 1);
  const theRest = vectors.filter((v) => !alongAnAxis.includes(v));
  expect(theRest.every((v) => v.map(Math.abs).sort().join() === '1,2,2')).toBe(true);

  // the box unfolded: the path crosses two faces that share an edge, so it is the diagonal of a rectangle (one side) by (the other two added)
  const sides = [3, 4, 5];
  const unfolded = sides.map((alone, i) => { const others = sides.filter((_, j) => j !== i); return { rectangle: [others[0] + others[1], alone], path: Math.hypot(others[0] + others[1], alone) }; });
  const shortest = Math.min(...unfolded.map((u) => u.path));
  const longer = unfolded.map((u) => u.path).filter((path) => path > shortest).sort((a, b) => a - b);
  expect(unfolded.map((u) => u.rectangle.join(' by '))).toEqual(['9 by 3', '8 by 4', '7 by 5']);
  await push.expectPushIt('vectors-3d.html', [
    { find: 'How many different vectors like this are there', key: push.number(vectors.length), accept: ['30'], reject: ['6', '24', '27', '26'], slips: [
      { typed: '6', is: push.number(alongAnAxis.length), says: /Count again/ },
      { typed: '24', is: push.number(theRest.length), says: /There are also vectors along the axes/ },
      { typed: '27', is: push.number(theRest.length + alongAnAxis.length / 2), says: /can be 3 or -3/ }] },
    { find: 'Find the exact length, in centimetres, of its shortest path to the fly', key: push.number(shortest, 1e-12), accept: ['sqrt(74)', 'sqrt74', '\u221a74'], reject: ['sqrt(50)', '8.60', '74', 'sqrt(80)'], slips: [
      { typed: 'sqrt(50)', is: push.number(Math.hypot(...sides), 1e-12), says: /space diagonal/ },
      { typed: 'sqrt(80)', is: push.number(longer[0], 1e-12), says: /a rectangle 8 cm by 4 cm/ },
      { typed: 'sqrt(90)', is: push.number(longer[1], 1e-12), says: /a rectangle 9 cm by 3 cm/ },
      { typed: '12', is: push.number(sides.reduce((a, b) => a + b, 0)), says: /length along three edges/ },
      { typed: '8.60', is: push.roundingOf(shortest, 1), says: /That is the decimal value/, sameValue: true }] },
  ]);
});
