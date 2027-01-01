// The pictures of a method in KS3 worked examples and worked answers (src/book/ks3/method-pictures.mjs): each is drawn from
// numbers or terms, and those must be the ones the words beside it use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadUnits } from '../src/book/ks3/load.mjs';
import { METHOD_PICTURE, drawMethodPicture, expandMethodPictures, withoutMethodPictures } from '../src/book/ks3/method-pictures.mjs';

const live = (await loadUnits()).filter((u) => u.status === 'live').map((u) => ({ id: u.id, html: readFileSync(u.pageFile, 'utf8').replace(/\r\n/g, '\n') }));
const BLOCK = /<div class="(?:worked|worked faded|solution)">[\s\S]*?<\/div>/g;
const words = (html) => withoutMethodPictures(html).replace(/&sup2;/g, '\u00b2').replace(/&sup3;/g, '\u00b3').replace(/&minus;/g, '\u2212').replace(/<[^>]+>|&[a-z]+;/g, ' ').replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1');
const numbersIn = (text) => new Set((text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
const labelsOf = ({ shapes }) => [...shapes.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]);
// Every picture with the words it sits beside: its whole question, or its worked example.
const pictured = live.flatMap(({ id, html }) => [...html.matchAll(BLOCK)].flatMap((block) => {
  const isAnswer = block[0].startsWith('<div class="solution">');
  const around = isAnswer ? html.slice(html.lastIndexOf('<div class="q"', block.index), block.index) + block[0] : block[0];
  return [...block[0].matchAll(METHOD_PICTURE)].map(([, token]) => ({ where: `${id}: {see:${token}}`, token, text: words(around) }));
}));

test('a grid multiplies its edges, keeps signs and shades like terms', () => {
  assert.deepEqual(labelsOf(drawMethodPicture('grid:x,7:x,-3')), ['x', '7', 'x', 'x\u00b2', '7x', '\u22123', '\u22123x', '\u221221']);
  assert.deepEqual(labelsOf(drawMethodPicture('grid:y,-4:y,-4')).slice(-1), ['16']);
  assert.deepEqual(labelsOf(drawMethodPicture('grid:2n,3:6n')), ['2n', '3', '6n', '12n\u00b2', '18n']);
  const shades = (token) => [...drawMethodPicture(token).shapes.matchAll(/fill="currentColor" fill-opacity="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(shades('grid:x,4:x,1').length, 2);
  assert.deepEqual(shades('grid:x^2,6x,5:x,2').sort(), ['0.15', '0.15', '0.3', '0.3']);
  assert.equal(shades('grid:x,4:3').length, 0);
});

test('a blank picture never says what it hides, in its labels or its description', () => {
  for (const [token, hidden] of [['grid-try:y,2:y,5', /10|squared|5y/], ['grid-back:2y,3:5', /2y|\b[35]\b/], ['table:Litres=8,1,10;Square metres=36,~4.5,~45', /4\.5|45|[\u00d7\u00f7]|ied|divided/], ['parts:Boys=4;~Girls=7:7', /49|each part is 7/i]]) {
    const picture = drawMethodPicture(token);
    assert.doesNotMatch(`${labelsOf(picture).join(' ')} ${picture.title} ${picture.desc}`, hidden, token);
    assert.ok(labelsOf(picture).includes('?'));
  }
});

test('a ratio table names the one step that takes every row across', () => {
  assert.deepEqual(labelsOf(drawMethodPicture('table:Hours=3,1;Kilometres=270,90')).slice(-2), ['\u00f7 3', '\u00f7 3']);
  assert.match(drawMethodPicture('table:Pounds=40,12;Percentage=100,30').desc, /every row is multiplied by 0\.3\./);
  assert.match(drawMethodPicture('table:Hours=0.75,1;Kilometres=90,120').desc, /divided by 0\.75/);
});

test('a wrong, mistyped or misplaced picture stops the build', () => {
  assert.throws(() => drawMethodPicture('table:Hours=3,1;Kilometres=270,80'), /same number/);
  assert.throws(() => drawMethodPicture('table:Litres=8,1;Metres=36,~4'), /same number/);
  assert.throws(() => drawMethodPicture('table:Hours=3,1'), /2 or more rows/);
  assert.throws(() => drawMethodPicture('grid:x,4'), /not how grid is written/);
  assert.throws(() => drawMethodPicture('grid:x,y+1:x'), /not a term/);
  assert.throws(() => drawMethodPicture('gird:x,4:x,1'), /unknown kind/);
  assert.throws(() => expandMethodPictures('<div class="key">{see:grid:x,4:x,1}</div>', 'u'), /outside a worked/);
  assert.throws(() => expandMethodPictures('<div class="worked faded">{see:grid:x,4:x,1}<details class="check-line"></details></div>', 'u'), /gives away/);
});

test('each picture uses the numbers and terms of the words beside it', () => {
  assert.ok(pictured.length >= 150);
  for (const { where, token, text } of pictured) {
    const picture = drawMethodPicture(token);
    const said = numbersIn(text);
    if (token.startsWith('grid')) {
      const squashed = text.replace(/\s+/g, '');
      // its edges are the terms of the brackets, which the words give; the boxes are multiplied out from them
      const edges = labelsOf(drawMethodPicture(token.replace(/^grid-\w+/, 'grid'))).slice(0, picture.cells[0].length);
      for (const label of edges) assert.ok(squashed.includes(label.replace('\u2212', '')), `${where}: nothing beside it says ${label}`);
    } else if (token.startsWith('table')) {
      // 100% and the amount for 1 are the whole and the unit: they may go without saying
      const cells = picture.rows.flatMap((row) => row.cells.map((cell) => cell.value));
      const unsaid = cells.filter((value) => !said.has(value) && value !== 1 && value !== 100 && !said.has(value - 100) && !said.has(100 - value));
      assert.deepEqual(unsaid, [], where);
    } else for (const row of picture.rows) {
      assert.ok(said.has(row.count) || row.count === 1, `${where}: ${row.count} parts`);
      if (picture.size) assert.ok(said.has(picture.size), `${where}: parts of ${picture.size}`);
    }
  }
});

test('the answer to a typed question is in its picture, or the picture is marked as one step', () => {
  for (const { id, html } of live) for (const question of html.split(/(?=<div class="q")/).slice(1)) {
    const solution = question.match(/<div class="solution">[\s\S]*?<\/div>/)[0];
    const key = question.match(/data-answers="(\d+(?:\.\d+)?)[";]/)?.[1];
    const tables = [...solution.matchAll(METHOD_PICTURE)].map(([, token]) => token).filter((token) => token.startsWith('table'));
    if (!key || tables.length === 0) continue;
    const shown = tables.flatMap((token) => drawMethodPicture(token).rows.flatMap((row) => row.cells.map((cell) => cell.value)));
    assert.ok(shown.includes(Number(key)) || SHOWS_A_STEP.has(tables[0]), `${id}: {see:${tables[0]}} does not show ${key}`);
  }
});
// The picture is the harder step, and the words finish: hours to minutes, and one year of interest to three.
const SHOWS_A_STEP = new Set(['table:Hours=1,1.75;Kilometres=80,140', 'table:Percentage=100,1,5;Pounds=400,4,20']);

test('built pages draw every picture, and the answer keys keep words only', () => {
  for (const { id, html } of live) {
    const built = readFileSync(new URL(`../public/courses/ks3/${id}.html`, import.meta.url), 'utf8');
    assert.equal(built.split('class="figure qfig see-fig"').length - 1, (html.match(METHOD_PICTURE) ?? []).length, id);
  }
  for (const year of [7, 8, 9]) assert.doesNotMatch(readFileSync(new URL(`../public/courses/ks3/key/y${year}.html`, import.meta.url), 'utf8'), /\{see:|see-fig/);
});
