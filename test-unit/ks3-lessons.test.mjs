import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { SITE_HOST } from '../site.config.mjs';
import { loadUnits } from '../src/book/ks3/load.mjs';
import { checkKs3Coverage, checkKs3Lesson, ended, ks3Source, outlineUnit, questionsSaid, raised } from '../scripts/ks3-lessons-lib.mjs';
import { keptTogether } from '../scripts/ks3-lesson-deck.mjs';
import { writePptx } from '../scripts/pptx-lib.mjs';
import { parseRanges } from '../public/js/book-ranges.mjs';

// The KS3 teacher lesson plans and their slides: docs/ks3-lesson-plans-plan.md.
const PUBLIC = join(import.meta.dirname, '..', 'public');
const LESSONS_DIR = join(PUBLIC, 'courses', 'ks3', 'lessons');
const loaded = await loadUnits();
const units = (Array.isArray(loaded) ? loaded : loaded.units).filter((u) => u.lessons);
const outlineOf = (unit) => outlineUnit(unit, readFileSync(unit.pageFile, 'utf8'));
const plans = units.flatMap((unit) => unit.lessons.map((lesson, i) => ({ unit, lesson, name: `${unit.id}-${i + 1}` })));
const htmlOf = (name) => readFileSync(join(LESSONS_DIR, `${name}.html`), 'utf8');
const mainOf = (html) => /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
const partsOf = (name) => unzipSync(readFileSync(join(LESSONS_DIR, `${name}.pptx`)));
const inOrder = (parts, folder) => Object.keys(parts).filter((n) => new RegExp(`^ppt/${folder}/\\w+\\d+\\.xml$`).test(n)).sort((a, b) => Number(/(\d+)\.xml/.exec(a)[1]) - Number(/(\d+)\.xml/.exec(b)[1]));
const textOf = (xml) => [...xml.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)].map((p) => [...p[1].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => m[1]).join('')).join('\n')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('\u00a0', ' ');
const slidesOf = (parts) => inOrder(parts, 'slides').map((n) => textOf(strFromU8(parts[n])));
const titleOf = (slide) => slide.split('\n')[0];

test('the folder has a page and a set of slides for every lesson written, and nothing else', () => {
  const expected = ['index.html', ...plans.flatMap(({ name }) => [`${name}.html`, `${name}.pptx`])].sort();
  assert.ok(plans.length >= 18);
  assert.deepEqual(readdirSync(LESSONS_DIR).sort(), expected);
});

test('a hand-written lesson with a part missing, or a unit with a skill missed, stops the build', () => {
  const [unit] = units;
  const read = outlineOf(unit);
  const [first] = unit.lessons;
  const mixed = unit.lessons.at(-1);
  assert.doesNotThrow(() => checkKs3Lesson(unit.id, 1, first, read));
  for (const [change, message] of [
    [{ title: '' }, /needs title/],
    [{ notes: undefined }, /needs notes/],
    [{ hook: { ...first.hook, payoff: '' } }, /needs a hook/],
    [{ hook: { ...first.hook, options: ['only one'] } }, /2 to 4 options/],
    [{ can: [99] }, /needs "can"/],
    [{ skills: [99] }, /which the page does not have/],
    [{ skills: [1, 2, 3] }, /teaches 1 to 2 skills/],
    [{ activity: undefined }, /needs an activity/],
    [{ asides: [{ after: 99, title: 't', q: 'q', a: 'a' }] }, /whole class is not asked/],
    [{ asides: [{ after: 4, title: 't', q: 'q', a: '' }] }, /aside without/],
    [{ routes: { ...first.routes, stretch: [] } }, /"Stretch it"/],
  ]) assert.throws(() => checkKs3Lesson(unit.id, 1, { ...first, ...change }, read), message);
  assert.throws(() => checkKs3Lesson(unit.id, 3, { ...mixed, deeper: undefined }, read), /something deeper/);
  assert.throws(() => checkKs3Coverage(unit.id, unit.lessons.slice(1), read), /once each, in order/);
  assert.throws(() => checkKs3Coverage(unit.id, unit.lessons.slice(0, -1), read), /mixed lesson/);
  assert.throws(() => checkKs3Coverage(unit.id, unit.lessons, { ...read, outline: { ...read.outline, checklist: [...read.outline.checklist, 'fly'] } }), /"I can" statement/);
});

test('the lessons of a unit reach every question on its page, once each', () => {
  for (const unit of units) {
    const specs = unit.lessons.map((_, i) => /Questions ([\d,-]+) only/.exec(mainOf(htmlOf(`${unit.id}-${i + 1}`)))[1]);
    const read = outlineOf(unit);
    const reached = [...read.warmUp.questions.map((q) => q.n), ...specs.flatMap((spec) => [...parseRanges(spec)])].sort((a, b) => a - b);
    assert.deepEqual(reached, Array.from({ length: read.outline.questionCount }, (_, i) => i + 1), unit.id);
  }
});

test('no route question is a question or an example already on the unit page', () => {
  const squash = (text) => text.replace(/<[^>]*>/g, '').replace(/\s+/g, '').toLowerCase();
  const problems = [];
  for (const { unit, lesson, name } of plans) {
    const page = squash(ks3Source(readFileSync(unit.pageFile, 'utf8')));
    for (const task of Object.values(lesson.routes ?? {}).flat()) if (page.includes(squash(task.q))) problems.push(`${name}: ${task.q}`);
  }
  assert.deepEqual(problems, []);
});

test('every link on every plan stays on this site and resolves, and every #anchor is on its page', () => {
  const problems = [];
  const fileFor = (pathname) => {
    const file = join(PUBLIC, decodeURIComponent(pathname));
    if (existsSync(`${file}.html`)) return `${file}.html`;
    return existsSync(file) && statSync(file).isDirectory() ? join(file, 'index.html') : file;
  };
  const ids = new Map();
  for (const name of ['index', ...plans.map((p) => p.name)]) {
    for (const [, href] of mainOf(htmlOf(name)).matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const url = new URL(href.replaceAll('&amp;', '&'), `http://localhost/courses/ks3/lessons/${name}.html`);
      if (url.hostname !== 'localhost') { problems.push(`${name}: links out to ${href}`); continue; }
      const file = fileFor(url.pathname);
      if (!existsSync(file)) { problems.push(`${name}: ${href} (no such page)`); continue; }
      if (!url.hash) continue;
      if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
      if (!ids.get(file).has(url.hash.slice(1))) problems.push(`${name}: ${href} (no such id)`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every plan is noindex, has its parts in order, and never skips a heading level', () => {
  for (const { name } of plans) {
    const html = htmlOf(name);
    assert.match(html, /<meta name="robots" content="noindex/, name);
    const main = mainOf(html);
    const h2s = [...main.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].split(' (')[0].split(':')[0]);
    assert.deepEqual(h2s, ['At a glance', 'Starter', 'Main lesson', 'Plenary', 'Links into the course'], name);
    const levels = [...main.matchAll(/<h([1-4])\b/g)].map((m) => Number(m[1]));
    levels.forEach((level, i) => assert.ok(level - (levels[i - 1] ?? 0) <= 1, `${name}: heading ${i + 1} skips a level`));
    assert.doesNotMatch(main, /Type (it like|the number)/, `${name}: an instruction for the website's answer box`);
    assert.doesNotMatch(main, /\{[a-z-]+:|undefined|\[object|NaN|[?!]<\/a>\./, name);
  }
});

test('the plans are out of the search index and the sitemaps', () => {
  for (const file of ['courses/ks3/search-index.json', 'sitemap.xml', 'sitemap-pages.xml']) assert.ok(!readFileSync(join(PUBLIC, file), 'utf8').includes('ks3/lessons'), file);
});

test('every set of slides is a whole package whose links stay on this site, with no text below 20 points but the foot', () => {
  const problems = [];
  for (const { name } of plans) {
    const parts = partsOf(name);
    for (const [part, bytes] of Object.entries(parts).filter(([p]) => p.endsWith('.rels'))) {
      const from = new URL(part.replace(/_rels\/([^/]*)\.rels$/, '$1'), 'file:///');
      for (const [, target, isWeb] of strFromU8(bytes).matchAll(/Target="([^"]*)"( TargetMode="External")?/g)) {
        if (isWeb ? !new RegExp(`^https://${SITE_HOST}/(courses|big-ideas)/`).test(target) : !parts[new URL(target, from).pathname.slice(1)]) problems.push(`${name}: ${part} points at ${target}`);
      }
    }
    for (const slide of inOrder(parts, 'slides').slice(1)) {
      const xml = strFromU8(parts[slide]);
      // A big table may go down to 16 points (docs/slide-standards.md, "Tables").
      for (const [table] of xml.matchAll(/<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g)) for (const [, size] of table.matchAll(/<a:rPr[^>]*\ssz="(\d+)"/g)) if (Number(size) < 1600) problems.push(`${name}: ${slide} has a table at ${size / 100} points`);
      for (const shape of xml.replace(/<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g, '').split('<p:sp>').slice(1)) {
        if (/name="(Stage|Footer|Scale note)[^"]*"/.test(shape)) continue;
        for (const [, size] of shape.matchAll(/<a:rPr[^>]*\ssz="(\d+)"/g)) if (Number(size) < 2000) problems.push(`${name}: ${slide} has text at ${size / 100} points`);
      }
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('the slides open with the question, settle it at the end, and finish with where to review and what to read ahead', () => {
  for (const { lesson, name } of plans) {
    const parts = partsOf(name);
    const slides = slidesOf(parts);
    const titles = slides.map(titleOf);
    const notes = inOrder(parts, 'notesSlides').map((n) => textOf(strFromU8(parts[n]))).join('\n');
    assert.equal(titles[1], 'Make your call', name);
    assert.deepEqual(titles.slice(-2), ['Where to review this lesson', 'Read ahead'], name);
    const plain = (text) => text.replace(/[()^]/g, '').replace(/\s+/g, ' '); // powers are raised on a slide, without their brackets
    const shown = (text) => slides.findIndex((s) => plain(s).includes(plain(text)));
    assert.equal(shown(lesson.hook.ask), 1, `${name}: the opening question`);
    assert.equal(titles[shown(lesson.hook.payoff)], 'Settle it', `${name}: the payoff comes only at the end`);
    const settle = slides.find((s) => titleOf(s) === 'Settle it');
    assert.ok(plain(settle).includes(plain(lesson.hook.ask)), `${name}: the question is shown again with its answer`);
    assert.ok(!titles.some((t) => /^Settle it \(continued/.test(t)), `${name}: the question and its answer share one slide`);
    for (const aside of lesson.asides ?? []) {
      assert.equal(titles[shown(aside.q)], aside.title, `${name}: ${aside.title}`);
      assert.ok(plain(notes).includes(plain(aside.a)) && shown(aside.a) < 0, `${name}: the answer to "${aside.title}" is in the notes only`);
    }
    assert.ok(!slides.some((s) => /\(continued[^\n]*\n[A-D]\s/.test(s)), `${name}: the choices of a question are split over two slides`);
    assert.ok(notes.includes('Question '), `${name}: answers in the notes`);
    for (const route of Object.values(lesson.routes ?? {})) for (const task of route) assert.equal(titles[shown(task.q)], 'Choose your start', `${name}: ${task.q}`);
    assert.doesNotMatch(slides.join('\n') + notes, /\{[a-z-]+:|undefined|\[object|(?:tiles|plotter|number line) above|\w[?!]\.(\s|$)/, name);
  }
});

test('each follow-up question comes straight after the page question it follows on from', () => {
  const before = (name, title) => { const slides = slidesOf(partsOf(name)); return slides[slides.findIndex((t) => titleOf(t) === title) - 1]; };
  assert.match(before('y7-powers-roots-1', 'Is 7 the only one?'), /square root of 81/);
  assert.match(before('y7-powers-roots-3', 'Is 12,345,678 a square number?'), /ends in 2, 3, 7 or 8/);
});

test('an exit-ticket question is kept back: no whiteboard list or earlier slide has it', () => {
  for (const { lesson, name } of plans.filter((p) => p.lesson.skills !== 'mixed')) {
    const main = mainOf(htmlOf(name));
    const exit = [...main.split('<h3>Exit ticket</h3>')[1].split('</ul>')[0].matchAll(/Question (\d+)</g)].map((m) => Number(m[1]));
    const sequence = main.split('<h3>Teaching sequence</h3>')[1].split('<h3>')[0];
    const inClass = [...sequence.matchAll(/\?q=([\d,-]+)"/g)].flatMap((m) => [...parseRanges(m[1])]);
    assert.equal(exit.length, lesson.skills.length, name);
    assert.ok(inClass.length >= 2 * lesson.skills.length, name);
    assert.deepEqual(exit.filter((n) => inClass.includes(n)), [], name);
  }
});

test('the small helpers: source shorthand, powers, full stops, calculations on one line, and cards that cannot fit', () => {
  assert.equal(ks3Source('7{frac:5/6} and {nb:3 × 4}'), '7 {frac:5/6} and 3 × 4');
  assert.equal(ks3Source('a {term:prime-number}'), 'a {term:prime-number|prime number}');
  assert.equal(raised('2^10 < 3^(7)'), '2<sup>10</sup> &lt; 3<sup>7</sup>');
  assert.deepEqual(['Near enough', 'How far?'].map(ended), ['Near enough.', 'How far?']);
  assert.equal(keptTogether('Work out 53 × 38.'), 'Work out 53\u00a0×\u00a038.');
  assert.equal(keptTogether('12 + 34 + 56 + 78 + 90 + 12'), '12 + 34 + 56 + 78 + 90 + 12');
  assert.deepEqual([[30], [4, 8], [12, 13, 14, 16]].map(questionsSaid), ['question 30', 'questions 4 and 8', 'questions 12-14 and 16']);
  assert.equal(keptTogether('such as 1 3/4, or 1/5 − 1/6'), 'such as 1\u00a03/4, or 1/5\u00a0−\u00a01/6');
  const card = { heading: 'A', colour: '1C3A5E', lines: [{ text: 'too much text '.repeat(80) }] };
  assert.throws(() => writePptx({ title: 'T', slides: [{ title: 'Full', body: [], cards: [card, card, card] }] }), /does not fit at 20 points/);
});

test('each link to a Big Ideas page uses that page\'s own title', () => {
  const plain = (text) => text.replace(/&hellip;/g, '…').replace(/&rsquo;/g, '’').replace(/<[^>]*>/g, '');
  for (const { lesson, name } of plans.filter((p) => p.lesson.hook.see)) {
    const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(join(PUBLIC, lesson.hook.see.path), 'utf8'))?.[1];
    assert.equal(lesson.hook.see.title, plain(h1), name);
  }
});
