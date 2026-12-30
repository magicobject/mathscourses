import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { SITE_HOST } from '../site.config.mjs';
import { LESSONS } from '../src/book/lessons.mjs';
import { checkCoverage, outlineTopicPage, rangesOf } from '../scripts/lessons-lib.mjs';
import { deckQuestions, forSlides, forTheBoard, tableOf } from '../scripts/lesson-deck.mjs';
import { BODY, SLIDE, TEXT, laidOut, runsOf, writePptx } from '../scripts/pptx-lib.mjs';
import { Resvg } from '@resvg/resvg-js';
import { cropped, figureRenderer } from '../scripts/deck-figures.mjs';
import { TEMPLATE_PATH, slideTemplate } from '../scripts/slide-template.mjs';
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
      for (const [, target, mode] of strFromU8(bytes).matchAll(/Target="([^"]*)"( TargetMode="External")?/g)) {
        // A web link may only lead into the GCSE course.
        if (mode) {
          if (!target.startsWith(`https://${SITE_HOST}/courses/gcse/`)) problems.push(`${name}: ${part} links out to ${target}`);
          continue;
        }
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

// ---------- the standards in docs/slide-standards.md ----------
const decks = () => readdirSync(LESSONS_DIR).filter((n) => n.endsWith('.pptx'));
const slideXmlOf = (name) => Object.entries(partsOf(name)).filter(([n]) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).map(([n, b]) => [n, strFromU8(b)]);
const boxOf = (xml) => {
  const [x, y] = /<a:off x="(\d+)" y="(\d+)"/.exec(xml).slice(1).map(Number);
  const [width, height] = /<a:ext cx="(\d+)" cy="(\d+)"/.exec(xml).slice(1).map(Number);
  return { x, y, width, height };
};

test('no slide says "Now on your own"; it is "Where to review this lesson"', () => {
  const all = decks().flatMap((name) => slideXmlOf(name).map(([, xml]) => textOf(xml))).join('\n');
  assert.doesNotMatch(all, /now on your own/i);
  assert.match(all, /Where to review this lesson/);
});

test('every diagram is large, on the slide, and clear of the text and the footer', () => {
  const problems = [];
  for (const name of decks()) {
    for (const [part, xml] of slideXmlOf(name)) {
      const picture = /<p:pic>[\s\S]*?<\/p:pic>/.exec(xml)?.[0];
      if (!picture) continue;
      const at = boxOf(picture);
      // Large: half the body's height, or nearly half its width (a wide drawing beside a long worked example).
      const large = at.height >= BODY.height * 0.5 || at.width >= BODY.width * 0.45;
      if (!large) problems.push(`${name} ${part}: the diagram is ${at.width} by ${at.height}`);
      if (at.x < 0 || at.x + at.width > SLIDE.width || at.y + at.height > BODY.y + BODY.height) problems.push(`${name} ${part}: the diagram leaves the body`);
      const words = /<p:sp>(?:(?!<\/p:sp>)[\s\S])*?name="Text"[\s\S]*?<\/p:sp>/.exec(xml)?.[0];
      if (!words) continue;
      const text = boxOf(words);
      if (at.x < text.x + text.width && text.x < at.x + at.width && at.y < text.y + text.height && text.y < at.y + at.height) problems.push(`${name} ${part}: the diagram is over the text`);
    }
  }
  assert.deepEqual(problems, []);
});

test('slide text is 20 points or more, and is never left for PowerPoint to shrink', () => {
  const problems = [];
  for (const name of decks()) {
    for (const [part, xml] of slideXmlOf(name)) {
      if (xml.includes('normAutofit')) problems.push(`${name} ${part}: shrink to fit is on`);
      const words = /name="Text"[\s\S]*?<\/p:sp>/.exec(xml)?.[0] ?? '';
      for (const [, size] of words.matchAll(/ sz="(\d+)"/g)) if (Number(size) < TEXT.smallest * 100) problems.push(`${name} ${part}: ${size / 100} point text`);
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('long text carries on to another slide, with the notes on the first', () => {
  const body = Array.from({ length: 30 }, (_, i) => ({ text: `Point ${i} is long enough to take a whole line of the slide or so.`, bullet: true }));
  const pages = laidOut({ title: 'Watch out', body, notes: ['n'] });
  assert.ok(pages.length > 1);
  assert.equal(pages[1].title, 'Watch out (continued)');
  assert.deepEqual([pages[0].notes, pages[1].notes], [['n'], []]);
  assert.ok(pages.every((p) => p.size >= TEXT.smallest));
  assert.equal(pages.flatMap((p) => p.paragraphs).length, body.length);
});

test('a drawing is cropped to what is drawn', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect x="150" y="100" width="100" height="100"/></svg>';
  const { width, svg: tight } = cropped(svg, {});
  assert.ok(width < 120, `${width}`);
  assert.match(tight, /viewBox="144 94 112 112"/);
});

test('the template in docs/templates is the one the code makes', () => {
  assert.deepEqual(new Uint8Array(readFileSync(TEMPLATE_PATH)), slideTemplate(), 'run node scripts/slide-template.mjs');
});

test('cropping allows for a viewBox that does not start at nought, and for shapes inside a moved group', () => {
  const offset = cropped('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -50 400 300"><rect x="-90" y="-40" width="100" height="100"/></svg>', {});
  assert.match(offset.svg, /viewBox="-96 -46 112 112"/);
  const moved = cropped('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><g transform="translate(100 100)"><rect x="-90" y="0" width="20" height="20"/><rect x="0" y="0" width="20" height="20"/></g></svg>', {});
  assert.match(moved.svg, /viewBox="4 94 122 32"/);
});

// Every diagram with a moved group or an offset viewBox (the two ways a crop has gone wrong) and every fifth of the rest:
// drawing all of them takes many minutes.
test('no diagram of any GCSE topic page loses a drawn pixel when its margins are cut off', () => {
  const render = figureRenderer(root);
  const inkOf = (svg, fonts) => {
    const { pixels } = new Resvg(svg, { font: fonts }).render();
    let drawn = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 64) drawn += 1;
    return drawn;
  };
  const problems = [];
  let checked = 0;
  let seen = 0;
  for (const topicId of Object.keys(LESSONS)) {
    for (const [figure] of forSlides(pageOf(topicId)).matchAll(/<figure[\s\S]*?<\/figure>/g)) {
      const source = /<svg\b[\s\S]*?<\/svg>/.exec(figure)?.[0];
      if (!source) continue;
      seen += 1;
      if (seen % 5 && !/transform="translate|viewBox="-/.test(source)) continue;
      const { drawing, fonts } = render.prepare(source);
      const [, , , width, height] = /viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) ([\d.]+)"/.exec(drawing);
      const open = /<svg\b[^>]*>/.exec(drawing)[0];
      const sized = open.replace(/\s(?:width|height)="[^"]*"/g, '').replace(/viewBox="([\d.-]+ [\d.-]+) [^"]*"/, `viewBox="$1 ${Math.ceil(width)} ${Math.ceil(height)}"`);
      const whole = drawing.replace(open, `${sized.slice(0, -1)} width="${Math.ceil(width)}" height="${Math.ceil(height)}">`);
      const before = inkOf(whole, fonts);
      const after = inkOf(cropped(drawing, { font: fonts }).svg, fonts);
      if (after < before * 0.995) problems.push(`${topicId}: ${/<title[^>]*>([^<]*)/.exec(source)?.[1]} keeps ${after} of ${before}`);
      checked += 1;
    }
  }
  assert.ok(checked > 150, `only ${checked} of ${seen} diagrams checked`);
  assert.deepEqual(problems, []);
});

// ---------- no internet in the room: everything the lesson asks is on the slides ----------
const squashed = (text) => runsOf(text).map((r) => r.text).join('').replace(/\s+/g, '');
const inOrder = (name) => slideXmlOf(name).sort(([a], [b]) => Number(/\d+(?=\.xml)/.exec(a)[0]) - Number(/\d+(?=\.xml)/.exec(b)[0])).map(([, xml]) => textOf(xml));
const titleOf = (xml) => textOf(/name="Title"[\s\S]*?<\/p:sp>/.exec(xml)?.[0] ?? '');

test('every question of every lesson is on its slides, with its facts', () => {
  const problems = [];
  for (const [topicId, lessons] of Object.entries(LESSONS)) {
    const source = pageOf(topicId);
    const questions = deckQuestions(source);
    const outline = outlineTopicPage(source);
    lessons.forEach((lesson, i) => {
      const shown = squashed(inOrder(`${topicId}-${i + 1}.pptx`).join(' ')).replace(/[\^_{}]/g, '');
      const has = (text) => shown.includes(squashed(text).replace(/[\^_{}]/g, ''));
      const taught = lesson.sections.flatMap((id) => outline.sections.find((s) => s.id === id).questions.map((q) => q.n));
      for (const n of parseRanges(lesson.questions).filter((wanted) => taught.includes(wanted))) {
        const q = questions.get(n);
        if (!has(forTheBoard(q.text))) problems.push(`${topicId} lesson ${i + 1}: question ${n} is not on a slide`);
        for (const block of [...q.context.before, ...q.context.after]) {
          for (const line of block.items ?? (block.text ? [block.text] : [])) if (!has(line)) problems.push(`${topicId} lesson ${i + 1}: question ${n} has lost "${line}"`);
        }
      }
    });
  }
  assert.deepEqual(problems, []);
});

test('each deck has one "Where to review this lesson" slide, just before the last one', () => {
  const problems = [];
  for (const name of decks()) {
    const titles = slideXmlOf(name).sort(([a], [b]) => Number(/\d+(?=\.xml)/.exec(a)[0]) - Number(/\d+(?=\.xml)/.exec(b)[0])).map(([, xml]) => titleOf(xml));
    const at = titles.flatMap((title, i) => (title.startsWith('Where to review') ? [i] : []));
    if (at.length !== 1 || titles[at[0] + 1] !== 'Read ahead' || at[0] + 2 !== titles.length) problems.push(`${name}: slides ${at.join(', ')} of ${titles.length}`);
  }
  assert.deepEqual(problems, []);
});

test('the last slide links a keen student to the next lesson, or on to the next topic, at places the page really has', () => {
  const problems = [];
  for (const name of decks()) {
    const parts = partsOf(name);
    const slides = Object.keys(parts).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    const rels = strFromU8(parts[`ppt/slides/_rels/slide${slides.length}.xml.rels`]);
    const links = [...rels.matchAll(/Target="([^"]*)" TargetMode="External"/g)].map((m) => new URL(m[1]));
    if (!links.length) problems.push(`${name}: no link on the last slide`);
    for (const link of links) {
      const page = new URL(`../public${link.pathname}`, import.meta.url);
      if (!existsSync(page)) problems.push(`${name}: no page ${link.pathname}`);
      else if (link.hash && !readFileSync(page, 'utf8').includes(`id="${link.hash.slice(1)}"`)) problems.push(`${name}: no heading ${link.hash}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('a question that points at a table on the page takes the table with it', () => {
  const page = '<table><tr><th>Die</th><td>1</td></tr></table><div class="q" data-answers="1"><p class="qtext">Use the table above. What is it?</p></div>'
    + '<div class="q" data-answers="1"><p class="qtext">Use the same table. And this?</p></div><div class="q" data-answers="1"><p class="qtext">And with no table?</p></div>';
  assert.deepEqual([...deckQuestions(page).values()].map((q) => q.table?.rows ?? null), [[['Die', '1']], [['Die', '1']], null]);
});

test('typing instructions read as board instructions', () => {
  assert.equal(forTheBoard('Solve it. Type x first, then y, like 9,3.'), 'Solve it. Write x first, then y, like 9,3.');
  assert.equal(forTheBoard('Find the midpoint. Type them like (2, 5).'), 'Find the midpoint.');
  assert.equal(forTheBoard('Solve x² = 4. Type your answer like 2 or 5.'), 'Solve x² = 4.');
  assert.equal(forTheBoard('Zara types in a whole number.'), 'Zara types in a whole number.');
});

test('the facts shared by the parts of a question, and the question it follows on from, come with it', () => {
  const q = (words) => `<div class="q" data-answers="1"><p class="qtext">${words}</p></div>`;
  const page = `<h3>Question 1</h3>\n<p class="muted">The perimeter is 29 cm.</p>\n${q('(a) Form it.')}\n${q('(b) Solve it.')}\n<h3>Question 2</h3>\n${q('The side of the square is 2 cm. What is its area?')}\n${q('What is the perimeter of the square in the last question?')}`;
  const lines = [...deckQuestions(page).values()].map((question) => question.context.before.map((block) => block.text));
  assert.deepEqual(lines, [['The perimeter is 29 cm.'], ['The perimeter is 29 cm.'], [], ['The last question: The side of the square is 2 cm. What is its area?']]);
});

test('no slide tells the class to use the answer boxes of the web page', () => {
  const all = decks().flatMap((name) => slideXmlOf(name).map(([, xml]) => textOf(xml))).join('\n');
  assert.doesNotMatch(all, /answer box|type only the rule|Type it as|Type a fraction/i);
  assert.equal(forTheBoard('Type 1, press =.'), 'Type 1, press =.');
});
