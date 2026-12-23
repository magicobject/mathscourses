// Stage E4 (docs/further-mechanics-plan.md): the standard centre-of-mass results come from one list
// (src/book/fmech/standard-results.mjs) and are shown through the {standard-results} token, so none is typed twice.
// Each was checked at stage E0 against the formulae booklets (docs/further-mechanics-syllabus.md, section 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STANDARD_RESULTS, standardResultsBox } from '../src/book/fmech/standard-results.mjs';
import { BOARDS } from '../src/book/fmech/topics.mjs';
import { toMathML, toLinear } from '../scripts/book-math.mjs';

test('the list is the seven results the AQA, Edexcel and OCR A booklets print, with the values they print', () => {
  const results = Object.fromEntries(STANDARD_RESULTS.map((r) => [r.id, toLinear(r.result)]));
  assert.deepEqual(results, {
    triangle: '2/3',
    arc: '(r sin alpha)/alpha',
    sector: '(2r sin alpha)/(3alpha)',
    'solid-hemisphere': '(3/8)r',
    'hemispherical-shell': '(1/2)r',
    'solid-cone': '(1/4)h',
    'conical-shell': '(1/3)h',
  });
  for (const r of STANDARD_RESULTS) {
    assert.deepEqual([...r.boards].sort(), ['aqa', 'edexcel-fm2', 'ocr'], `${r.id}: MEI's booklet prints no centre of mass`);
    for (const board of r.boards) assert.ok(board in BOARDS, `${r.id}: ${board}`);
    assert.doesNotThrow(() => toMathML(r.result), r.id);
    assert.ok(r.shape && r.measured, `${r.id}: says the body and where the distance is measured from`);
  }
});

test('the box lists every result once, says which booklets print them, and leaves the maths for the build', () => {
  const box = standardResultsBox();
  for (const r of STANDARD_RESULTS) assert.equal(box.split(`data-result="${r.id}"`).length - 1, 1, r.id);
  assert.match(box, /Formulae you are given/);
  assert.match(box, /MEI&rsquo;s booklet does not print them/);
  assert.match(box, /\{m:frac\(2r sin alpha, 3alpha\)\}/);
});

test('no page types a standard result by hand: the sector, cone and hemisphere results come from the token', () => {
  const folder = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics');
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.html'))) {
    const page = readFileSync(join(folder, file), 'utf8');
    assert.doesNotMatch(page, /frac\(2r sin alpha, 3alpha\)|frac\(3, 8\) ?r\b/, `${file}: use {standard-results}, or derive the result in the lesson`);
  }
});
