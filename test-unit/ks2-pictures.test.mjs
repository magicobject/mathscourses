// The KS2 picture puzzles (docs/ks2-authoring.md, "Picture puzzles"): drawings from numbers, ids that move no saved tick, and
// the same rules for every puzzle as for a mission's other questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadMissions } from '../src/book/ks2/load.mjs';
import { drawPicture, expandPictures } from '../src/book/ks2/pictures.mjs';
import { addPictureSection, addPicturesLink, picturesFileOf, pictureQuestions } from '../scripts/ks2-pictures-lib.mjs';
import { addQuestionIds } from '../scripts/book-lib.mjs';

const missions = (await loadMissions()).filter((m) => m.status === 'live');
const withPictures = missions.filter((m) => existsSync(picturesFileOf(m)));
const countOf = (cls, { shapes }) => shapes.split(`class="${cls}"`).length - 1;
const words = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questionsOf = (html) => html.split(/(?=<div class="q")/).filter((part) => part.startsWith('<div class="q"'));

test('each drawing shows the numbers it is given', () => {
  assert.equal(countOf('pz-ring', drawPicture('groups', [5, 4])), 5);
  assert.equal(countOf('pz-counter', drawPicture('groups', [5, 4])), 20);
  assert.equal(countOf('pz-shaded', drawPicture('bars', [5, 7, 2])), 7);
  assert.equal(countOf('pz-empty', drawPicture('bars', [5, 7, 2])), 3);
  assert.equal(countOf('pz-tile', drawPicture('tiles', [11])), 11);
  assert.equal(countOf('pz-red', drawPicture('strip', [3, 8])), 3);
  assert.equal(countOf('pz-blue', drawPicture('strip', [3, 8])), 8);
  assert.equal(countOf('pz-tile', drawPicture('cover', [5, 8, 3, 4])), 28);
  assert.equal(countOf('pz-shaded', drawPicture('take', [6, 9, 5])), 14);
  assert.equal(countOf('pz-tile', drawPicture('torn', [5, 3])), 16); // 15 whole tiles and the torn strip
  assert.equal(countOf('pz-blue', drawPicture('parts', [1, 8, 5])), 8);
});

test('a mistyped picture stops the build', () => {
  assert.throws(() => expandPictures('{pic:grups:5:4}', 'x'), /unknown kind/);
  assert.throws(() => expandPictures('{pic:groups:5}', 'x'), /needs 2/);
});

test('adding picture puzzles changes no other question\'s id', () => {
  assert.ok(withPictures.length >= 4);
  for (const m of withPictures) {
    const before = addQuestionIds(readFileSync(m.pageFile, 'utf8'), m.id);
    const after = addPictureSection(before, m);
    const idsAndText = (html) => questionsOf(html).filter((q) => !/^[^>]* data-picture/.test(q)).map((q) => q.split('</p>')[0]);
    assert.deepEqual(idsAndText(after), idsAndText(before), m.id);
    assert.ok(after.indexOf('data-pictures') < after.indexOf('flip-section'));
    const ids = [...after.matchAll(/data-qid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${m.id}: ids repeat`);
    assert.deepEqual(ids.filter((id) => /-pic\d+$/.test(id)), [1, 2, 3].map((n) => `${m.id}-pic${n}`));
  }
});

test('a mission with no pictures.html is left as it was', () => {
  const plain = missions.find((m) => !withPictures.includes(m));
  const html = readFileSync(plain.pageFile, 'utf8');
  assert.equal(addPicturesLink(addPictureSection(html, plain)), html);
});

for (const m of withPictures) {
  const [spot, build, puzzle, ...rest] = questionsOf(pictureQuestions(m));

  test(`${m.id}: one to spot, one to build, one to puzzle out, each with clues and a worked answer`, () => {
    assert.equal(rest.length, 0);
    assert.match(spot, /data-type="mc"/);
    assert.match(build, / data-build="(groups|bars|rows|colour)"/);
    assert.match(puzzle, /<figure class="figure qfig">/);
    for (const q of [spot, build, puzzle]) {
      assert.ok((q.match(/<ol class="ladder">[\s\S]*?<\/ol>/)?.[0].match(/<li>/g) ?? []).length >= 2);
      assert.match(q, /<div class="solution">/);
      const asked = words(q.match(/<p class="qtext">([\s\S]*?)<\/p>/)[1].replace(/\{frac:[^}]+\}/g, 'x'));
      assert.ok(asked.split(' ').filter((word) => /\w/.test(word)).length <= 16, `long: ${asked}`);
      assert.doesNotMatch(words(q), /\b(just|simply|easy|obviously|clearly)\b/i);
    }
  });

  test(`${m.id}: the spot it puzzle has 3 pictures, one right, each wrong one explained, each described`, () => {
    const options = spot.split('<ul class="options">')[1].split('</ul>')[0].split(/(?=<li)/).filter((o) => o.startsWith('<li'));
    assert.equal(options.length, 3);
    assert.equal(options.filter((o) => o.startsWith('<li data-correct>')).length, 1);
    assert.equal(options.filter((o) => /^<li data-why="[^"]{10,}">/.test(o)).length, 2);
    const names = options.map((o) => words(o.match(/<span class="sr-only">([\s\S]*?)<\/span>/)[1]));
    assert.equal(new Set(names).size, 3);
  });

  test(`${m.id}: typed puzzles explain the slips, and give the answer only in the worked answer`, () => {
    for (const q of [build, puzzle]) {
      const key = q.match(/data-answers="(\d+)"/)[1];
      const has = (text) => new RegExp(`(^|[^0-9])${key}([^0-9]|$)`).test(words(text));
      assert.ok(has(q.split('<div class="solution">')[1]));
      const slips = [...q.matchAll(/data-if="([^"]+)"/g)].map((match) => match[1]);
      assert.ok(slips.length >= 3);
      assert.ok(!slips.includes(key));
      const hidden = [...(q.match(/<ol class="ladder">[\s\S]*?<\/ol>/)[0].matchAll(/<li>([\s\S]*?)<\/li>/g)), ...q.matchAll(/<desc[^>]*>([\s\S]*?)<\/desc>/g)];
      for (const [, text] of hidden) assert.ok(!has(text), `${m.id}: "${words(text)}" says the answer ${key}`);
    }
  });
}
