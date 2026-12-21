// Shared checks for the Beyond A-level pages that close with "From drill to exam" (the Part 4 toolkit pages and the
// multiple-choice page), and exact arithmetic for recomputing their long questions.
//
// The shape every such page keeps (owner's feedback, 21 Dec 2026: a clear path through every page, and say why the
// examples are small when the exam is hard):
//  - a "Your path on this page" box in the hero, linking to "From drill to exam";
//  - a "From drill to exam" section after Exam style and before Why it works, saying why the drills are small, what the
//    long question looks like and how to scale up;
//  - on a toolkit page, ONE long question there: parts (i), (ii), ... worth 20 marks in all, every part written on paper
//    (data-type="show"), with a hint ladder, a worked solution and a mark scheme with one line per mark;
//  - a "Next:" line naming the next topic in course order (src/book/beyond/topics.mjs).
import assert from 'node:assert/strict';
import { TOPICS } from '../../src/book/beyond/topics.mjs';

/** The topic after `id` in course order, or undefined for the last one. */
export function nextTopicAfter(id) {
  const at = TOPICS.findIndex((topic) => topic.id === id);
  assert.ok(at >= 0, `${id} is a topic`);
  return TOPICS[at + 1];
}

/** The questions of the long question: every .q after the "From drill to exam" heading. */
export function capstoneParts(source) {
  const start = source.indexOf('<h2>From drill to exam</h2>');
  const end = source.indexOf('<h2>Why it works</h2>');
  assert.ok(start > 0 && end > start, 'From drill to exam comes before Why it works');
  return source.slice(start, end).split(/(?=<div class="q[" ])/).slice(1).map((block) => {
    const opening = block.slice(0, block.indexOf('>') + 1);
    return {
      block,
      type: /data-type="([^"]*)"/.exec(opening)?.[1],
      marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
      label: /<p class="qtext"><b>\(([ivx]+)\)<\/b> \[(\d+) marks?\]/.exec(block),
      hints: [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>/g)].length,
      markLines: [...block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
      solutionParagraphs: [...(/<div class="solution">([\s\S]*)/.exec(block)?.[1] ?? '').matchAll(/<p>/g)].length,
    };
  });
}

/** Is this question one of the long question's parts (labelled (i), (ii), ...)? */
export const isCapstonePart = (raw) => /^<b>\([ivx]+\)<\/b>/.test(raw.trim());

/**
 * The checks every page that closes with "From drill to exam" must pass.
 * @param {string} source the page source
 * @param {string} id the topic id
 * @param {{ capstone?: boolean }} [options] capstone: false for a page whose closing section has no long question
 */
export function checkDrillToExamShape(source, id, { capstone = true } = {}) {
  const hero = source.slice(0, source.indexOf('<nav class="crumbs"'));
  assert.match(hero, /<div class="key your-path">\s*<p><b>Your path on this page\.<\/b><\/p>/, 'the path box is in the hero, before the breadcrumb');
  assert.match(hero, /href="#s-from-drill-to-exam"/, 'the path box links to From drill to exam');
  for (const step of ['First', 'Then', 'Skip', 'Last']) assert.match(hero, new RegExp(`<li><b>${step}</b>`), `the path box says ${step}`);

  const exam = source.indexOf('<h2>Exam style</h2>');
  const drill = source.indexOf('<h2>From drill to exam</h2>');
  const why = source.indexOf('<h2>Why it works</h2>');
  assert.ok(exam > 0 && drill > exam && why > drill, 'From drill to exam sits between Exam style and Why it works');
  const section = source.slice(drill, why);
  assert.match(section, /<b>Why the examples above are small\.<\/b>/);
  assert.match(section, /<b>What the (?:long|real) question looks like\.<\/b>/);
  assert.match(section, /<b>How to scale up from the drills:<\/b>/);
  assert.equal(/https?:\/\//.test(section), false, 'no external link');

  if (capstone) {
    assert.match(section, /<h3>A long question to try \(20 marks\)<\/h3>/);
    const parts = capstoneParts(source);
    assert.ok(parts.length >= 3, 'the long question has at least three parts');
    const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi'];
    parts.forEach((part, i) => {
      assert.equal(part.type, 'show', `part ${i + 1} is written on paper`);
      assert.ok(part.label, `part ${i + 1} starts with its label and marks`);
      assert.equal(part.label[1], romans[i], `part ${i + 1} is labelled (${romans[i]})`);
      assert.equal(Number(part.label[2]), part.marks, `part (${romans[i]}) says the marks it carries`);
      assert.ok(part.hints >= 2, `part (${romans[i]}) has a hint ladder of at least two rungs`);
      assert.equal(part.markLines.length, part.marks, `part (${romans[i]}) has one mark-scheme line per mark`);
      assert.ok(part.markLines.includes('M') || part.markLines.includes('B'), `part (${romans[i]}) has a method or independent mark`);
      assert.ok(part.solutionParagraphs >= 1, `part (${romans[i]}) has a written solution`);
    });
    assert.equal(parts.reduce((total, part) => total + part.marks, 0), 20, 'the long question is worth 20 marks');
    assert.ok(parts.slice(1).some((part) => /part \(i+v?\)/i.test(part.block)), 'a later part uses an earlier part');
  }

  const next = nextTopicAfter(id);
  const line = /<p class="next-topic"><b>Next:<\/b> ([\s\S]*?)<\/p>/.exec(source);
  assert.ok(line, 'the page has a Next line');
  if (next) assert.equal(line[1], `<a href="${next.id}.html">${next.title}</a>`, 'Next names the next topic in course order');
  else assert.match(line[1], /last page of the course/);
}

// ---------- exact arithmetic ----------

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
/** An exact fraction n/d with BigInt parts, in lowest terms and with a positive denominator. */
export const fr = (n, d = 1) => {
  let num = BigInt(n); let den = BigInt(d);
  assert.notEqual(den, 0n, 'zero denominator');
  if (den < 0n) { num = -num; den = -den; }
  const g = gcd(num, den) || 1n;
  return Object.freeze({ n: num / g, d: den / g });
};
export const add = (x, y) => fr(x.n * y.d + y.n * x.d, x.d * y.d);
export const sub = (x, y) => fr(x.n * y.d - y.n * x.d, x.d * y.d);
export const mul = (x, y) => fr(x.n * y.n, x.d * y.d);
export const div = (x, y) => fr(x.n * y.d, x.d * y.n);
export const eq = (x, y) => x.n === y.n && x.d === y.d;
export const lt = (x, y) => x.n * y.d < y.n * x.d;
export const toNumber = (x) => Number(x.n) / Number(x.d);
export const show = (x) => (x.d === 1n ? `${x.n}` : `${x.n}/${x.d}`);

/**
 * Numbers a + b sqrt(root) with a and b exact fractions: enough for every surd the long questions use.
 * Each value carries its root, and mixing two roots is an error.
 */
export function surdField(root) {
  const make = (a, b = fr(0)) => Object.freeze({ a: typeof a === 'object' ? a : fr(a), b: typeof b === 'object' ? b : fr(b), root });
  const same = (x, y) => assert.equal(x.root, y.root, 'two different surds mixed');
  return {
    of: make,
    add: (x, y) => { same(x, y); return make(add(x.a, y.a), add(x.b, y.b)); },
    sub: (x, y) => { same(x, y); return make(sub(x.a, y.a), sub(x.b, y.b)); },
    mul: (x, y) => { same(x, y); return make(add(mul(x.a, y.a), mul(fr(root), mul(x.b, y.b))), add(mul(x.a, y.b), mul(x.b, y.a))); },
    eq: (x, y) => { same(x, y); return eq(x.a, y.a) && eq(x.b, y.b); },
    value: (x) => toNumber(x.a) + toNumber(x.b) * Math.sqrt(root),
    pow(x, n) { let out = make(1); for (let i = 0; i < n; i += 1) out = this.mul(out, x); return out; },
  };
}
