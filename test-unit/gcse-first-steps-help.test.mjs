// The three GCSE pages a student meets before solving equations: Negative numbers, Order of operations and Algebra basics.
// Nobody should be left stuck there, so every question has at least two clues, no clue or wrong-answer message hands over
// the answer, every "Try it" can be answered and checked, and every sum written in the help is right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const PAGES = ['negative-numbers', 'order-of-operations', 'algebra-basics'];
const read = (page) => readFileSync(new URL(`../src/pages/courses/gcse/${page}.html`, import.meta.url), 'utf8');

const plain = (html) => html
  .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/\{frac:([^}/]*)\/([^}]*)\}/g, '(($1) ÷ ($2))')
  .replace(/<sup>(\d)<\/sup>/g, (_, d) => ({ 2: '²', 3: '³' })[d] ?? `^${d}`)
  .replace(/<\/(p|li|h3|div|summary)>/g, '\n').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&minus;/g, '−').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&sup2;/g, '²').replace(/&sup3;/g, '³')
  .replace(/&radic;/g, '√')
  .replace(/&[a-z]+;|&#\d+;/g, ' ');

const questionsOf = (html) => html.split(/(?=<div class="q")/).slice(1).map((part, i) => ({
  number: i + 1,
  keys: (/^<div class="q"[^>]*data-answers="([^"]*)"/.exec(part)?.[1] ?? '').split(';').filter(Boolean),
  clues: [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(part)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
  wrong: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(part)?.[1] ?? '').matchAll(/<li data-if="[^"]*">([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
}));

// The value of an expression made only of numbers, signs, brackets and powers; null if it is anything else.
export function valueOf(expression) {
  const source = expression.replace(/\s+/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
  if (!/\d/.test(source) || /[^\d.()+\-*/²³]/.test(source)) return null;
  let at = 0;
  const take = (ch) => source[at] === ch && ++at > 0;
  const atom = () => {
    if (take('(')) { const v = sum(); if (!take(')')) throw new Error('bracket'); return v; }
    const m = /^\d+(\.\d+)?/.exec(source.slice(at));
    if (!m) throw new Error('number');
    at += m[0].length;
    return Number(m[0]);
  };
  const power = () => { let v = atom(); if (take('²')) v **= 2; else if (take('³')) v **= 3; return v; };
  const signed = () => (take('-') ? -signed() : power());
  const product = () => { let v = signed(); for (;;) { if (take('*')) v *= signed(); else if (take('/')) v /= signed(); else return v; } };
  function sum() { let v = product(); for (;;) { if (take('+')) v += product(); else if (take('-')) v -= product(); else return v; } }
  try { const v = sum(); return at === source.length ? v : null; } catch { return null; }
}

// Every pair of number expressions written with "=" between them, read as far as the numbers go on each side.
export function sumsIn(text) {
  const pairs = [];
  // A full stop or a line end closes a sum; a decimal point does not.
  const sentences = text.split(/\.(?!\d)|\n/);
  for (const sentence of sentences) for (const chain of sentence.matchAll(/(?<![\w.)²³?√])(?=[\d(−])[\d.()+−×÷²³ ]+(?:=[\d.()+−×÷²³ ]+)+/g)) {
    const next = sentence.slice(chain.index + chain[0].length)[0] ?? '';
    // "5x + 4 = 19" and "? − 2 = 7": the numbers after a letter or a gap are the end of something longer, so leave them.
    const before = sentence.slice(0, chain.index).trimEnd();
    if (/[+−×÷√]$/.test(before) || (chain[0].startsWith('−') && /([)²³?]|(^|[^a-z])\d*[a-z])$/i.test(before))) continue;
    const sides = chain[0].split('=').map((s) => s.trim().replace(/\.$/, ''));
    if (/[a-z?]/i.test(next) && !/\s$/.test(chain[0])) sides.pop(); // "3 × 5 = 15x": the last side goes on into letters
    for (let i = 1; i < sides.length; i += 1) {
      const [a, b] = [valueOf(sides[i - 1]), valueOf(sides[i])];
      if (a !== null && b !== null) pairs.push({ text: `${sides[i - 1]} = ${sides[i]}`, right: Math.abs(a - b) < 1e-9 });
    }
  }
  return pairs;
}

test('the sum reader knows a right sum from a wrong one', () => {
  assert.equal(valueOf('−3² + (−3)²'), 0);
  assert.equal(valueOf('18 − 10 ÷ 5 × 3'), 12);
  assert.deepEqual(sumsIn('So 2 − (−6) = 2 + 6 = 9.').map((p) => p.right), [true, false]);
});

for (const page of PAGES) {
  const html = read(page);
  const questions = questionsOf(html);

  test(`${page}: every question has at least two clues`, () => {
    assert.deepEqual(questions.filter((q) => q.clues.length < 2).map((q) => q.number), []);
  });

  test(`${page}: no clue or wrong-answer message says what the answer is`, () => {
    const tight = (s) => s.replace(/\s+/g, '').replace(/−/g, '-');
    const given = [];
    for (const q of questions) {
      for (const line of [...q.clues, ...q.wrong]) {
        for (const key of q.keys) {
          const k = tight(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp(`[=:]${k}(?![\\w.²^(+×÷]|-\\d)`).test(tight(line).replace(/\.$/, ''))) given.push(`Q${q.number}: ${line.trim()}`);
        }
      }
    }
    assert.deepEqual(given, []);
  });

  test(`${page}: every "Try it" is a box with a gap to fill and an answer to check`, () => {
    assert.doesNotMatch(html, /<b>Try it:<\/b>/);
    for (const box of html.match(/<h3>Try it<\/h3>[\s\S]*?<\/div>/g) ?? []) {
      assert.match(box, /class="blank" data-answers="[^"]+"/);
      assert.match(box, /<details class="check-line"><summary>Check my answer<\/summary>/);
    }
  });

  test(`${page}: every sum written with numbers in the examples, clues and worked answers is right`, () => {
    const help = [
      ...html.matchAll(/<div class="worked(?: faded)?">[\s\S]*?<\/ol>(?:\s*<p class="muted">[\s\S]*?<\/p>)?/g),
      ...html.matchAll(/<details class="check-line">[\s\S]*?<\/details>/g),
      ...html.matchAll(/<ol class="ladder">[\s\S]*?<\/ol>/g),
      ...html.matchAll(/<div class="solution">[\s\S]*?<\/div>/g),
    ].map((m) => plain(m[0]));
    const sums = help.flatMap(sumsIn);
    assert.ok(sums.length > 60, `only ${sums.length} sums were read`);
    assert.deepEqual(sums.filter((s) => !s.right).map((s) => s.text), []);
  });
}
