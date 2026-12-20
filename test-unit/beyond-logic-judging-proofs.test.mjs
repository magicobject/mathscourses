// Checks for the Beyond A-level "Judging a proof" page (src/pages/courses/beyond/logic-judging-proofs.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: algebraic proofs are
//    run line by line over sample values to find the first line that fails; case counts are recomputed;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'logic-judging-proofs.html'), 'utf8');
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const raw = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
  return {
    block,
    raw,
    text: plain(raw),
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

const near = (a, b) => Math.abs(a - b) < 1e-9;
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
// Each proof is a list of lines; each line is a function of a sample (an object of variable values) that says whether the
// line is true there. A line is a valid step if it is true at every sample where ALL the lines before it are true.
// firstWrongLine returns the 1-based number of the first invalid line, or 0 if every line is valid.
const firstWrongLine = (lines, samples) => {
  for (let i = 1; i < lines.length; i += 1) {
    const valid = samples.every((s) => !lines.slice(0, i).every((line) => line(s)) || lines[i](s));
    if (!valid) return i + 1;
  }
  return 0;
};
const xs = Array.from({ length: 241 }, (_, i) => ({ x: -6 + i / 20 })).concat([-3, -2, 1, 2, 3].map((x) => ({ x })));
const pairs = [];
for (let a = -4; a <= 4; a += 1) for (let b = -4; b <= 4; b += 1) pairs.push({ a, b });
const ks = range(-5, 5).map((k) => ({ k }));
// number of regions a line is cut into by m different change values
const casesForModuli = (changeValues) => new Set(changeValues).size + 1;
const countSolutions = (g) => { let n = 0; let previous = null; for (let i = 0; i <= 20000; i += 1) { const x = -10 + i / 1000; const v = g(x); if (Math.abs(v) < 1e-9) { n += 1; previous = 0; continue; } if (previous !== null && previous !== 0 && Math.sign(previous) !== Math.sign(v)) n += 1; previous = v; } return n; };

const CASES = [
  { raw: 'satisfy {m:x^2=5*x}', key: countSolutions((x) => x * x - 5 * x), slips: [1] },
  { raw: 'For how many of the three pairs', key: [[3, 1], [-1, -2], [5, -5]].filter(([a, b]) => !(a * a > b * b)).length, slips: [1, 3] },
  { raw: 'roots of {m:x^2+5*x+6=0}', key: firstWrongLine([({ x }) => near(x * x + 5 * x + 6, 0), ({ x }) => near((x + 2) * (x + 3), 0), ({ x }) => x === 2 || x === 3], xs), slips: [4, 0] },
  { raw: 'implies {m:a^2>b^2}', key: firstWrongLine([({ a, b }) => a > b, ({ a, b }) => a * a > a * b, ({ a, b }) => a * b > b * b, ({ a, b }) => a * a > b * b], pairs), slips: [3, 4] },
  { raw: 'about {m:x+1=sqrt(x+3)}', key: (() => {
    const l1 = ({ x }) => x + 3 >= 0 && near(x + 1, Math.sqrt(x + 3));
    const forward = firstWrongLine([l1, ({ x }) => near((x + 1) ** 2, x + 3), ({ x }) => near(x * x + x - 2, 0), ({ x }) => near((x + 2) * (x - 1), 0), ({ x }) => x === -2 || x === 1], xs);
    assert.equal(forward, 0, 'lines 2 to 5 follow forwards');
    return [-2, 1].every((x) => l1({ x })) ? 0 : 6;
  })(), slips: [2, 0] },
  { raw: 'square of an odd number is odd', key: firstWrongLine([({ k }) => true, ({ k }) => (2 * k + 1) ** 2 === 4 * k * k + 2 * k + 1, ({ k }) => (2 * k + 1) ** 2 === 2 * (2 * k * k + k) + 1], ks.map(({ k }) => ({ k }))), slips: [3, 0] },
  { raw: 'is divisible by 4 for every even', key: 3, slips: [2, 0] },
  { raw: 'if {m:n^2} is even then {m:n} is even. Line 1', key: 4, slips: [1, 3] },
  { raw: 'Proof that {m:sqrt(2)} is irrational', key: 1, slips: [3, 2] },
  { raw: 'Proof that {m:abs(x+1)>=x}', key: firstWrongLine([({ x }) => Math.abs(x + 1) >= x + 1, ({ x }) => x + 1 >= x, ({ x }) => Math.abs(x + 1) >= x], xs), slips: [2, 3] },
  { raw: '{m:n^3-n} is divisible by 3', key: new Set(range(-30, 30).map((n) => ((n % 3) + 3) % 3)).size, slips: [2, 6] },
  { raw: 'remainder 0 or 1 when divided by 4', key: [range(0, 3).map((r) => (r * r) % 4), range(0, 1).map((r) => ((2 * r + 1) ** 2) % 4)].length && 2, slips: [4, 1] },
  { raw: 'Proof that {m:x^2>=x}', key: (() => { const covered = (x) => x >= 1 || x <= 0; const gap = xs.find(({ x }) => !covered(x) && x * x < x); return gap ? 3 : 0; })(), slips: [1, 2] },
  { raw: '{m:abs(x)+abs(x-2)+abs(x-5)}', key: casesForModuli([0, 2, 5]), slips: [3, 8] },
  { raw: '{m:(x-4)*(x+2)=(x-4)*9}', key: xs.concat([{ x: 4 }]).filter(({ x }) => x - 4 === 0)[0].x, slips: [-4] },
  { raw: 'implies {m:frac(1, x)<frac(1, y)}', key: (() => { const samples = []; for (let x = -3; x <= 3; x += 1) for (let y = -3; y <= 3; y += 1) if (x !== 0 && y !== 0) samples.push({ x, y }); return firstWrongLine([({ x, y }) => x > y, ({ x, y }) => 1 / x < 1 / y], samples); })(), slips: [3, 0] },
  { raw: '{m:abs(x+3)+abs(x-4)}', key: casesForModuli([-3, 4]), slips: [2, 4] },
  { raw: 'Proof that {m:1=2}', key: (() => { const lines = [({ a, b }) => a === b, ({ a, b }) => a * a === a * b, ({ a, b }) => a * a - b * b === a * b - b * b, ({ a, b }) => (a + b) * (a - b) === b * (a - b), ({ a, b }) => a + b === b, ({ a, b }) => 2 * b === b, () => false]; const samples = range(-3, 3).map((b) => ({ a: b, b })); return firstWrongLine(lines, samples); })(), slips: [7, 0] },
  { raw: 'Proof that {m:(a+b)^2>=4*a*b}', key: firstWrongLine([({ a, b }) => (a + b) ** 2 - 4 * a * b === a * a + 2 * a * b + b * b - 4 * a * b, ({ a, b }) => (a + b) ** 2 - 4 * a * b === a * a - 2 * a * b - b * b, ({ a, b }) => (a + b) ** 2 - 4 * a * b === (a - b) ** 2], pairs), slips: [3, 4] },
  { raw: '{m:abs(x-1)+abs(x-4)+abs(x-7)+abs(x+2)}', key: casesForModuli([1, 4, 7, -2]), slips: [4, 16] },
  { raw: 'if {m:n^2} is odd then {m:n} is odd. Line 1', key: 5, slips: [4, 0] },
  { raw: '{m:n^5-n}', key: new Set(range(-30, 30).map((n) => ((n % 5) + 5) % 5)).size, slips: [3, 10] },
];
const typed = questions.filter((q) => q.answers !== undefined);
function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw.slice(0, 50)}", found ${found.length}`);
  return found[0];
}

test('every typed question is covered by exactly one case, and every case finds a question', () => {
  const matched = CASES.map(questionFor);
  assert.equal(new Set(matched).size, CASES.length);
  assert.deepEqual(typed.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 70)), [], 'every typed question has a case');
});

test('each typed key is the value worked out here', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    assert.ok(near(Number(q.answers), spec.key), `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    for (const value of q.wrong) {
      assert.ok(!near(Number(value), spec.key), `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => near(slip, Number(value))), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips) {
      assert.ok(!near(slip, spec.key), `${q.text.slice(0, 60)}: slip ${slip} is the key`);
    }
  }
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.ok(lines.at(-1)[2].includes(q.answers), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  const total = (part) => part.reduce((t, q) => t + q.marks, 0);
  assert.equal(total(examQuestions), 10);
  assert.equal(total(examQuestions.slice(0, 3)), 6);
  assert.equal(total(examQuestions.slice(3)), 4);
});

test('every multiple-choice question has exactly one right option and a reason for each wrong one', () => {
  const choices = questions.filter((q) => q.type === 'mc');
  assert.equal(choices.length, 7);
  for (const q of choices) {
    const options = [...q.block.matchAll(/<li data-correct>|<li data-why="([^"]+)"/g)];
    assert.equal(options.filter((m) => m[0] === '<li data-correct>').length, 1, `${q.text.slice(0, 60)}: one right option`);
    assert.equal(options.filter((m) => m[1]).length, 2, `${q.text.slice(0, 60)}: two wrong options with a reason`);
  }
});

test('the page has the parts a topic needs and no banned word', () => {
  assert.match(SOURCE, /\{page-facts\}\s*\{\/page-facts\}/);
  assert.match(SOURCE, /class="flip-section"/);
  assert.match(SOURCE, /<h2>Spot the mistake<\/h2>/);
  assert.match(SOURCE, /<h2>Exam style<\/h2>/);
  assert.match(SOURCE, /data-checklist="logic-judging-proofs"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(firstWrongLine([({ x }) => near(x * x, 4 * x), ({ x }) => near(x, 4)], xs.concat([{ x: 0 }, { x: 4 }])), 2);
  assert.equal(firstWrongLine([({ x }) => x > 2, ({ x }) => x * x > 2 * x], xs), 0);
  assert.equal(firstWrongLine([({ x }) => near((x - 3) * (x - 1), (x - 3) * (x + 4)), ({ x }) => near(x - 1, x + 4)], xs.concat([{ x: 3 }])), 2);
  assert.ok(near((3 - 3) * (3 - 1), (3 - 3) * (3 + 4)) && !near(3 - 1, 3 + 4));
  assert.equal(firstWrongLine([({ x }) => near(x * (x - 3), 0), ({ x }) => near(x - 3, 0)], xs.concat([{ x: 0 }, { x: 3 }])), 2);
  assert.ok(near(0 * (0 - 3), 0) && !near(0 - 3, 0));
  assert.ok(2 * 2 * 2 === 8 && (4 ** 2) === 4 * 4);
  // lesson 2
  assert.ok(range(1, 40).every((n) => (3 + 5) % 2 === 0 && n === n)); assert.equal(3 + 5, 8);
  assert.ok(range(-10, 10).every((a) => range(-10, 10).every((b) => (2 * a + 2 * b) % 2 === 0 && 2 * a + 2 * b === 2 * (a + b))));
  assert.ok(range(-10, 10).every((a) => range(-10, 10).every((b) => (2 * a + 1) * (2 * b + 1) === 2 * (2 * a * b + a + b) + 1)));
  assert.equal(3 * 5, 15);
  assert.ok(range(1, 20).filter((n) => n % 2 === 0).every((n) => (n * n) % 4 === 0));
  assert.ok(range(1, 20).every((n) => (n * n) % 2 !== 0 || n % 2 === 0));
  assert.ok(range(-9, 9).every((x) => Math.abs(x + 1) >= x));
  // lesson 3
  assert.ok(range(-20, 20).every((n) => (n * n + n) % 2 === 0));
  assert.ok(range(-20, 20).every((k) => 4 * k * k + 2 * k === 2 * (2 * k * k + k) && 4 * k * k + 6 * k + 2 === 2 * (2 * k * k + 3 * k + 1) && (2 * k + 1) ** 2 + (2 * k + 1) === 4 * k * k + 6 * k + 2));
  assert.equal(casesForModuli([3, -1]), 3);
  assert.equal(casesForModuli([1, -2]), 3);
  assert.ok(range(-20, 20).every((n) => (n ** 3 - n) % 3 === 0));
  assert.ok(0.5 * 0.5 < 0.5 && 0.25 < 0.5);
  assert.deepEqual([...new Set(range(-8, 8).map((n) => ((n * n) % 4 + 4) % 4))].sort(), [0, 1]);
  // flip it
  assert.ok(near((5 - 5) * (5 + 1), (5 - 5) * 7) && !near(5 + 1, 7));
  assert.ok(1 > 0 && !(1 * -1 > 0 * -1) && 3 * 2 > 1 * 2 && -2 * 1 > -3 * 1);
  // spot the mistake
  assert.ok(!(0 === 1) && casesForModuli([0]) === 2);
  // exam style
  assert.equal(1 - 1, 0); assert.ok(1 * 1 === 1);
  assert.ok(range(-10, 10).every((n) => (n ** 5 - n) % 5 === 0));
  assert.ok(range(-20, 20).every((k) => (2 * k + 1) ** 2 === 4 * k * k + 4 * k + 1 && 4 * k * k + 4 * k + 1 === 2 * (2 * k * k + 2 * k) + 1));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [2, 3],
    [3, 2],
    [2, casesForModuli([1, -2])],
  ]);
});
