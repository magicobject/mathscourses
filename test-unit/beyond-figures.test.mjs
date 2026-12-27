// Checks every drawn figure of the Beyond A-level book (src/book/beyond/figures/<id>.mjs, where the id is a topic's or a
// practice paper's): it can be named, read aloud and seen in forced colours, its ids do not clash, and its page places it
// exactly once. In a paper it may sit only inside a worked solution.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expandPaperFigures, paperFaults, withoutSolutions } from '../scripts/beyond-papers.mjs';

const root = join(import.meta.dirname, '..');
const folder = join(root, 'src', 'book', 'beyond', 'figures');
const figures = [];
for (const file of readdirSync(folder).filter((name) => name.endsWith('.mjs')).sort()) {
  const { FIGURES } = await import(pathToFileURL(join(folder, file)).href);
  for (const [id, draw] of Object.entries(FIGURES)) figures.push({ id, owner: file.replace(/\.mjs$/, ''), html: draw() });
}

const pages = join(root, 'src', 'pages', 'courses', 'beyond');
const paperSources = join(pages, 'papers');
const isPaper = (owner) => existsSync(join(paperSources, `${owner}.html`));

test('every figure is a captioned figure whose pictures have a title and a description', () => {
  for (const { id, html } of figures) {
    assert.match(html, /^<figure class="(figure-lg|figure qfig)">/, id);
    assert.match(html, /<figcaption>[\s\S]+<\/figcaption><\/figure>$|<\/svg><\/figure>$/, id);
    for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
      assert.match(svg, /role="img"/, id);
      assert.match(svg, /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, id);
    }
  }
});

test('figures use the stylesheet colours, never their own', () => {
  for (const { id, html } of figures) assert.deepEqual(html.match(/(fill|stroke)\s*[:=]\s*"?#[0-9a-f]{3,6}/gi) ?? [], [], id);
});

test('no number failed to compute', () => {
  for (const { id, html } of figures) assert.doesNotMatch(html, /NaN|undefined|Infinity/, id);
});

test('ids are unique across the figures', () => {
  const ids = figures.flatMap(({ html }) => [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});

test('each figure is placed exactly once, on its own topic page or practice paper', () => {
  for (const { id, owner } of figures) {
    const page = readFileSync(join(isPaper(owner) ? paperSources : pages, `${owner}.html`), 'utf8');
    assert.equal(page.split(`{fig:${id}}`).length - 1, 1, `${owner}.html places {fig:${id}} once`);
  }
});

test('in a practice paper every sketch sits inside a worked solution, and has a drawing', () => {
  for (const file of readdirSync(paperSources).filter((name) => name.endsWith('.html'))) {
    const source = readFileSync(join(paperSources, file), 'utf8');
    assert.doesNotMatch(withoutSolutions(source), /\{fig:/, `${file}: a {fig:} outside a solution`);
    for (const [, id] of source.matchAll(/\{fig:([a-z0-9-]+)\}/g)) {
      assert.ok(figures.some((figure) => figure.id === id && `${figure.owner}.html` === file), `${file}: no drawing for {fig:${id}}`);
    }
  }
});

test('the paper build refuses a sketch in a question or a clue, and an unknown figure', () => {
  const paper = { id: 'x', kind: 'guided', style: 'mc', questions: 1 };
  const question = (inQuestion, inClue, inSolution) => `<div class="q"><p class="qtext">Q ${inQuestion}</p><ol class="ladder"><li>${inClue}</li></ol><div class="solution"><div>${inSolution}</div></div></div>`;
  const outside = (source) => paperFaults(source, paper).filter((fault) => fault.includes('{fig:}')).length;
  assert.equal(outside(question('', '', '{fig:x-a}')), 0);
  assert.equal(outside(question('{fig:x-a}', '', '')), 1);
  assert.equal(outside(question('', '{fig:x-a}', '')), 1);
  assert.equal(outside(`${question('', '', '')}<div class="key paper-next">{fig:x-a}</div>`), 1);
  assert.throws(() => expandPaperFigures('{fig:x-missing}', {}, 'x'), /unknown figure "x-missing"/);
});

test('a solution that is never closed cannot shelter a sketch', () => {
  const paper = { id: 'x', kind: 'guided', style: 'mc', questions: 2 };
  const open = (inSolution) => `<div class="q"><p class="qtext">Q</p><div class="solution">${inSolution}`;
  const next = (inQuestion) => `<div class="q"><p class="qtext">Q ${inQuestion}</p><div class="solution">S</div></div>`;
  const found = (source) => paperFaults(source, paper).filter((fault) => /\{fig:\}|not closed/.test(fault));
  // Never closed: the sketch in the next question, and the one in the open solution itself, are both reported.
  for (const source of [open('<div>') + next('{fig:x-a}'), open('{fig:x-a}') + next('')]) {
    assert.equal(found(source).length, 2, source);
    assert.match(withoutSolutions(source), /\{fig:x-a\}/, source);
  }
  // Closed only by a stray closer after the next question has started.
  assert.equal(found(`${open('')}${next('{fig:x-a}')}</div>`).length, 2);
  // Markup the raw-text scan would read differently from a browser is refused outright.
  const refused = (source) => paperFaults(source, paper).filter((fault) => /HTML comment|div tag/.test(fault)).length;
  assert.equal(refused(`<div class="q"><!-- <div class="solution"> --><p>{fig:x-a}</p></div>${next('')}`), 1);
  for (const closer of ['</div >', '</DIV>']) assert.equal(refused(`${open('S')}${closer}<p>{fig:x-a}</p></div>${next('')}`), 1, closer);
  assert.equal(refused(`${next('')}${next('')}`), 0);
  // A properly closed paper with a sketch in a solution has neither fault.
  assert.deepEqual(found(`${open('{fig:x-a}')}</div></div>${next('')}`), []);
});

test('every marked dot lies inside its picture', () => {
  for (const { id, html } of figures) {
    for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
      const [, , width, height] = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number);
      for (const [, x, y] of svg.matchAll(/<circle class="pt(?:-open)?" cx="([^"]+)" cy="([^"]+)"/g)) {
        assert.ok(Number(x) >= 0 && Number(x) <= width && Number(y) >= 0 && Number(y) <= height, `${id}: dot at ${x}, ${y}`);
      }
    }
  }
});
