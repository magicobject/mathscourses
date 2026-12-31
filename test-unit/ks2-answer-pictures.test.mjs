// The pictures in KS2 worked answers (src/book/ks2/answer-pictures.mjs): each is drawn from numbers, and those numbers must
// be the ones its own question and worked answer use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMissions } from '../src/book/ks2/load.mjs';
import { ANSWER_PICTURE, drawAnswerPicture, expandAnswerPictures, withoutAnswerPictures } from '../src/book/ks2/answer-pictures.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
const numbersIn = (words) => new Set((words.match(/\d+/g) ?? []).map(Number));
const countOf = (cls, { shapes }) => shapes.split(`class="${cls}"`).length - 1;
const questionsOf = (html) => html.split(/(?=<div class="q")/).slice(1);
const missions = (await loadMissions()).filter((m) => m.status === 'live').map((m) => ({ id: m.id, html: readFileSync(m.pageFile, 'utf8') }));
const pictured = missions.flatMap(({ id, html }) => questionsOf(html).flatMap((q, i) => [...q.matchAll(ANSWER_PICTURE)].map(([, token]) => ({ where: `${id} question ${i + 1}`, token, q }))));

// Questions where the picture shows one step, or the numbers that go into the answer, and not the answer itself.
const SHOWS_A_STEP = new Set([
  'y3-mult-2-by-1 question 32', 'y3-md-problems question 18', 'y3-md-problems question 20', 'y3-md-problems question 34', 'y4-md-problems question 19', 'y4-md-problems question 23',
  'y3-divide question 32', 'y4-mental-mult question 19', 'y4-mental-mult question 22', 'y4-mental-mult question 30', // how many factors or pairs: counted below
]);

test('each drawing shows the numbers it is given', () => {
  assert.equal(countOf('pz-tile', drawAnswerPicture('rows:4:40,7')), 4);
  assert.equal(countOf('pz-empty', drawAnswerPicture('rows:4:40,7')), 4);
  assert.equal(countOf('pz-tile', drawAnswerPicture('lots:5,1:9')), 5);
  assert.equal(countOf('pz-empty', drawAnswerPicture('lots:5,1:9')), 1);
  assert.equal(countOf('pz-tile', drawAnswerPicture('less:10:2:9')), 8);
  assert.equal(countOf('pz-ghost', drawAnswerPicture('less:10:2:9')), 2);
  assert.match(drawAnswerPicture('jumps:4:9').desc, /9 jumps of 4, starting at 0, land on 4, 8, 12, 16, 20, 24, 28, 32, 36\./);
  assert.equal(countOf('pz-tile', drawAnswerPicture('times:3:4')), 4);
  assert.equal(countOf('pz-counter', drawAnswerPicture('pairs:5:3:bikes:helmets')), 15);
  assert.equal(countOf('pz-tile', drawAnswerPicture('rects:16')), 48); // 1 by 16, 2 by 8 and 4 by 4
  assert.equal(countOf('pz-counter', drawAnswerPicture('groups:3:6')), 18);
});

test('a mistyped picture, one too thin to label, or one outside a worked answer stops the build', () => {
  assert.throws(() => drawAnswerPicture('row:4:40,7'), /unknown kind/);
  assert.throws(() => drawAnswerPicture('rows:4:40'), /not how rows is written/);
  assert.throws(() => drawAnswerPicture('rows:5:40,1'), /too thin/);
  assert.throws(() => drawAnswerPicture('jumps:2:20'), /do not fit/);
  assert.throws(() => expandAnswerPictures('<p>{why:jumps:4:9}</p>', 'x'), /outside a worked answer/);
});

test('each picture uses its own question\'s numbers, and shows the answer', () => {
  assert.ok(pictured.length >= 130);
  for (const { where, token, q } of pictured) {
    const picture = drawAnswerPicture(token);
    const words = plain(withoutAnswerPictures(q.split('<div class="solution">')[1].split('</div>')[0]));
    const said = numbersIn(`${plain(q.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)[1])} ${words}`);
    // "3 × 2 tens" says 20 as 2 tens.
    const isSaid = (n) => said.has(n) || (/\btens?\b/i.test(words) && n % 10 === 0 && said.has(n / 10));
    for (const n of picture.uses) assert.ok(isSaid(n) || n === 1 || n === 2, `${where}: {why:${token}} uses ${n}, which its question and worked answer do not`);
    const key = q.match(/data-answers="(\d+)"/)?.[1];
    if (key && !SHOWS_A_STEP.has(where)) assert.ok([picture.total, ...picture.uses, ...(picture.factorPairs?.flat() ?? []), picture.uses[0] + picture.uses[1], picture.uses[1] + (picture.uses[2] ?? NaN)].includes(Number(key)), `${where}: {why:${token}} does not show ${key}`);
    if (key) assert.ok(numbersIn(words).has(Number(key)), `${where}: the words of the worked answer do not give ${key}`);
    if (/lots|less|rows|jumps|pairs|times|groups/.test(token)) assert.ok(said.has(picture.total), `${where}: {why:${token}} makes ${picture.total}, which nothing beside it says`);
  }
});

test('a picture of factor pairs shows as many as the answer counts', () => {
  const pairsOf = (n) => drawAnswerPicture(`rects:${n}`).factorPairs;
  assert.equal(pairsOf(16).length, 3);
  assert.equal(pairsOf(36).length, 5);
  assert.equal(new Set(pairsOf(10).flat()).size, 4);
  assert.equal(new Set(pairsOf(12).flat()).size, 6);
});

test('built pages draw every picture, and the answer keys keep words only', () => {
  for (const { id, html } of missions) {
    const wanted = (html.match(ANSWER_PICTURE) ?? []).length;
    const file = join(root, `public/courses/ks2/${id}.html`);
    assert.ok(existsSync(file), `${id} is not built`);
    assert.equal(readFileSync(file, 'utf8').split('class="figure why-fig"').length - 1, wanted, id);
  }
  for (const year of [3, 4, 5, 6]) assert.doesNotMatch(readFileSync(join(root, `public/courses/ks2/key/y${year}.html`), 'utf8'), /\{why:|why-fig/);
});
