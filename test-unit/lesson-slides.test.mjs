import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { LESSONS } from '../src/book/lessons.mjs';
import { checkCoverage, outlineTopicPage, rangesOf } from '../scripts/lessons-lib.mjs';
import { forSlides, forTheBoard, tableOf } from '../scripts/lesson-deck.mjs';
import { runsOf, writePptx } from '../scripts/pptx-lib.mjs';
import { parseRanges } from '../public/js/book-ranges.mjs';

const root = join(import.meta.dirname, '..');
const LESSONS_DIR = join(root, 'public', 'courses', 'gcse', 'lessons');
const pageOf = (id) => readFileSync(join(root, 'src/pages/courses/gcse', `${id}.html`), 'utf8');
const partsOf = (name) => unzipSync(readFileSync(join(LESSONS_DIR, name)));
const textOf = (xml) => [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => m[1]).join(' ').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const slidesOf = (parts, folder) => Object.keys(parts).filter((n) => new RegExp(`^ppt/${folder}/\\w+\\d+\\.xml$`).test(n));

test('every question of every topic is in a plan: in class, in the warm-up, or set to come back to', () => {
  for (const [topicId, lessons] of Object.entries(LESSONS)) {
    const outline = outlineTopicPage(pageOf(topicId));
    const later = checkCoverage(topicId, lessons, outline);
    const covered = new Set([...lessons.map((l) => l.questions), ...later.map((l) => l.spec)].flatMap((spec) => parseRanges(spec)));
    for (const s of outline.sections.filter((section) => /^warm-up/i.test(section.title))) s.questions.forEach((q) => covered.add(q.n));
    assert.equal(covered.size, outline.questionCount, `${topicId}: questions no plan reaches`);
  }
});

test('the coverage check stops on a question, a section or an "I can" that no lesson has', () => {
  const lessons = LESSONS.pythagoras;
  const outline = outlineTopicPage(pageOf('pythagoras'));
  assert.throws(() => checkCoverage('pythagoras', lessons.slice(0, -1), outline), /no lesson for/);
  assert.throws(() => checkCoverage('pythagoras', lessons, { ...outline, checklist: [...outline.checklist, 'fly'] }), /"I can" statement/);
  assert.equal(rangesOf([3, 4, 5, 9, 11, 12]), '3-5,9,11-12');
});

test('every plan has a set of slides that opens as a package: each part named, each link inside it present', () => {
  const names = readdirSync(LESSONS_DIR);
  const plans = names.filter((n) => n.endsWith('.html') && n !== 'index.html').map((n) => n.replace('.html', '.pptx'));
  assert.deepEqual(names.filter((n) => n.endsWith('.pptx')).sort(), plans.sort());
  const problems = [];
  for (const name of plans) {
    const parts = partsOf(name);
    const types = strFromU8(parts['[Content_Types].xml']);
    for (const [part, bytes] of Object.entries(parts)) {
      if (part.endsWith('.xml') && !part.startsWith('[') && !types.includes(`PartName="/${part}"`)) problems.push(`${name}: ${part} has no content type`);
      if (!part.endsWith('.rels')) continue;
      const from = new URL(part.replace(/_rels\/([^/]*)\.rels$/, '$1'), 'file:///');
      for (const [, target] of strFromU8(bytes).matchAll(/Target="([^"]*)"/g)) {
        const to = new URL(target, from).pathname.slice(1);
        if (!parts[to]) problems.push(`${name}: ${part} points at ${to}, which is missing`);
      }
    }
    if (slidesOf(parts, 'slides').length < 8) problems.push(`${name}: only ${slidesOf(parts, 'slides').length} slides`);
  }
  assert.deepEqual(problems, []);
});

test('the slides keep the hook, the answers and the typing instructions off what the class sees', () => {
  const problems = [];
  for (const [topicId, lessons] of Object.entries(LESSONS)) {
    lessons.forEach((lesson, i) => {
      const parts = partsOf(`${topicId}-${i + 1}.pptx`);
      const shown = slidesOf(parts, 'slides').map((n) => textOf(strFromU8(parts[n]))).join('\n');
      const notes = slidesOf(parts, 'notesSlides').map((n) => textOf(strFromU8(parts[n]))).join('\n');
      const where = `${topicId} lesson ${i + 1}`;
      if (shown.includes(lesson.hook.slice(0, 60))) problems.push(`${where}: the hook is on a slide`);
      if (/type it like/i.test(shown)) problems.push(`${where}: a typing instruction is on a slide`);
      if (/\{(frac|term|md?):/.test(shown + notes)) problems.push(`${where}: an unexpanded token`);
      if (!notes.includes('Question ')) problems.push(`${where}: no answers in the notes`);
    });
  }
  assert.deepEqual(problems, []);
});

test('powers are raised, typing instructions are dropped, and the same deck is the same bytes', () => {
  assert.deepEqual(runsOf('x^2 + 10^(n)'), [{ text: 'x', sup: false }, { text: '2', sup: true }, { text: ' + 10', sup: false }, { text: 'n', sup: true }]);
  assert.equal(forTheBoard('Find the length. (Type it like 2√7 or 2sqrt7.)'), 'Find the length.');
  assert.equal(forTheBoard('Write the equation. Type it like x^2 + y^2 = 2.'), 'Write the equation.');
  const deck = { title: 'T', slides: [{ title: 'One', body: [{ text: 'a < b & c' }], notes: ['n'] }] };
  assert.deepEqual(writePptx(deck), writePptx(deck));
});

test('tables, subscripts and column vectors reach the slides', () => {
  assert.ok(Object.entries(partsOf('averages-2.pptx')).some(([n, b]) => n.startsWith('ppt/slides/s') && strFromU8(b).includes('<a:tbl>')));
  assert.deepEqual(tableOf('<table><caption>Goals</caption><tr><th>x</th><td>0</td></tr></table>'), { caption: 'Goals', rows: [['x', '0']] });
  assert.deepEqual(runsOf(forSlides('x<sub>n+1</sub>')), [{ text: 'x', sup: false }, { text: 'n+1', sup: false, sub: true }]);
  assert.equal(forSlides('<span role="img" aria-label="column vector 4 over minus 1" style="x"><span aria-hidden="true">4</span><span aria-hidden="true">&minus;1</span></span>'), '(4 over &minus;1)');
});

test('no slide or note shows a page code such as &pi; as letters', () => {
  const problems = [];
  for (const name of readdirSync(LESSONS_DIR).filter((n) => n.endsWith('.pptx'))) {
    for (const [part, bytes] of Object.entries(partsOf(name))) {
      if (part.endsWith('.xml') && /&amp;[a-zA-Z]+\d?;/.test(strFromU8(bytes))) problems.push(`${name} ${part}`);
    }
  }
  assert.deepEqual(problems, []);
});
