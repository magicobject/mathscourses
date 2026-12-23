// The KS3 book's source data: every unit folder is valid, the prerequisite graph builds (KS2 missions allowed as
// prerequisites), and the units match the syllabus. Plain Node tests, no browser: data checks belong here, not in
// Playwright (docs/ks3-plan.md section 8). Counts are asserted against docs/ks3-syllabus.md, not hand-kept here.
import { bindThousandsInText } from '../scripts/thousands-spacing.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderLivePrereqs, addStartButton } from '../scripts/book-build-lib.mjs';
import { loadUnits, loadGlossary, buildUnitGraph, graphForLivePrereqs, splitIntoTerms, syllabusOrder, TERMS, BLURB_MAX, STRANDS, YEARS } from '../src/book/ks3/load.mjs';
import { loadMissions } from '../src/book/ks2/load.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { matches, splitList } from '../public/js/book-answer.mjs';

const units = await loadUnits();
const ks2 = await loadMissions();
const glossary = await loadGlossary();
const ks2Ids = new Set(ks2.map((m) => m.id));
const unitIds = new Set(units.map((u) => u.id));
const syllabus = readFileSync(new URL('../docs/ks3-syllabus.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const syllabusIds = [...syllabus.matchAll(/^\| (y[789]-[a-z0-9-]+) \|/gm)].map((m) => m[1]);

test('the years are 7, 8 and 9, and the book has 94 units: 32, 32 and 30', () => {
  assert.deepEqual(YEARS, [7, 8, 9]);
  assert.equal(units.length, 94);
  assert.deepEqual(YEARS.map((y) => units.filter((u) => u.year === y).length), [32, 32, 30]);
});

test('the unit folders are exactly the units in docs/ks3-syllabus.md', () => {
  assert.equal(new Set(syllabusIds).size, syllabusIds.length, 'an id is listed twice in the syllabus');
  assert.deepEqual([...unitIds].sort(), [...syllabusIds].sort());
});

test('the six strands use the same letters as the GCSE book, and every strand is used in every year', () => {
  assert.deepEqual(Object.keys(STRANDS), ['n', 'a', 'r', 'g', 'p', 's']);
  for (const year of YEARS) {
    for (const strand of Object.keys(STRANDS)) assert.ok(units.some((u) => u.year === year && u.strand === strand), `Year ${year} has no ${strand} unit`);
  }
  for (const u of units) assert.ok(STRANDS[u.strand], `${u.id} strand`);
});

test('the prerequisite graph builds: no unknown unit or KS2 mission, no cycle, and every KS2 id exists', async () => {
  const graph = await buildUnitGraph(units);
  for (const u of units) assert.ok(graph.has(u.id));
  for (const u of units) for (const need of u.needs) assert.ok(unitIds.has(need) || ks2Ids.has(need), `${u.id} needs ${need}`);
});

test('KS2 missions are allowed as prerequisites, and the bridge from KS2 is y7-ready', async () => {
  const ready = units.find((u) => u.id === 'y7-ready');
  assert.deepEqual(ready.needs, ['y6-ready-secondary']);
  assert.ok(units.some((u) => u.needs.some((n) => ks2Ids.has(n))), 'no unit needs a KS2 mission');
  const graph = await buildUnitGraph(units);
  assert.equal(graph.get('y6-ready-secondary').href, '../ks2/y6-ready-secondary.html');
  assert.ok(graph.get('y7-ready').layer > graph.get('y6-ready-secondary').layer);
});

test('a unit never needs a later year', () => {
  const year = new Map(units.map((u) => [u.id, u.year]));
  for (const u of units) for (const need of u.needs) if (year.has(need)) assert.ok(year.get(need) <= u.year, `${u.id} needs ${need}`);
});

test('the graph refuses an unknown prerequisite, a later year and a cycle', async () => {
  const unit = (id, needs) => ({ id, year: Number(id[1]), strand: 'n', title: id, needs, words: [], status: 'planned' });
  await assert.rejects(buildUnitGraph([unit('y7-a', ['y7-nope'])]), /unknown unit or KS2 mission "y7-nope"/);
  await assert.rejects(buildUnitGraph([unit('y7-a', ['y8-b']), unit('y8-b', [])]), /from a later year/);
  await assert.rejects(buildUnitGraph([unit('y7-a', ['y7-b']), unit('y7-b', ['y7-a'])]), /cycle/);
  await assert.rejects(buildUnitGraph([unit('y7-a', ['y7-a'])]), /needs itself/);
});

test('every unit says what it covers, has a short plain blurb that differs from it, and names the GCSE topics it leads to', () => {
  const gcseTopics = new Set(TOPICS.map((t) => t.id));
  for (const u of units) {
    assert.ok(u.covers && u.covers.length > 20, `${u.id} covers`);
    assert.ok(typeof u.blurb === 'string' && u.blurb.length >= 10 && u.blurb.length <= BLURB_MAX, `${u.id} blurb: ${u.blurb}`);
    assert.notEqual(u.blurb, u.covers, `${u.id} blurb repeats covers`);
    assert.doesNotMatch(u.blurb, /!/, `${u.id} blurb uses an exclamation mark`);
    const plain = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const titleWords = plain(u.title).split(/\s+/);
    assert.ok(plain(u.blurb) !== plain(u.title) && !(titleWords.length > 2 && plain(u.blurb).includes(plain(u.title))), `${u.id} blurb only restates the title`);
    assert.ok(Array.isArray(u.leadsTo), `${u.id} leadsTo`);
    for (const topic of u.leadsTo) assert.ok(gcseTopics.has(topic), `${u.id} leads to unknown GCSE topic ${topic}`);
    assert.doesNotMatch(u.covers, /\by[789]-[a-z]/, `${u.id} covers names a unit id`);
    assert.doesNotMatch(u.title, /GCSE preview/, `${u.id}: the tag belongs in the preview flag, not the title`);
  }
  assert.equal(new Set(units.map((u) => u.title)).size, units.length, 'two units share a title');
});

test('GCSE preview: two whole units are flagged, and eighteen more units carry a preview part in their wording', () => {
  const whole = units.filter((u) => u.preview).map((u) => u.id).sort();
  assert.deepEqual(whole, ['y9-bearings', 'y9-fractional-indices']);
  for (const id of whole) assert.match(units.find((u) => u.id === id).covers, /^\[optional, GCSE topic\]/);
  const parts = units.filter((u) => !u.preview && u.covers.includes('[optional, GCSE topic]')).map((u) => u.id).sort();
  assert.deepEqual(parts, [
    // the seven parts labelled first
    'y8-inequalities', 'y9-3d-problems', 'y9-factorise', 'y9-percentage-multipliers', 'y9-simultaneous', 'y9-surds', 'y9-transformations-combined',
    // the eleven found by the syllabus check (docs/ks3-syllabus-check.md section 2), labelled on 7 Dec 2026; the lists are sorted below
    'y8-3d-shapes', 'y8-algebra-indices', 'y8-scatter', 'y8-standard-form', 'y8-transformations', 'y9-algebra-proof', 'y9-circle-properties', 'y9-combined-events', 'y9-line-equations', 'y9-quadratic-graphs',
    // its section 4 was already optional on the page; the wording was made to agree (owner decision, 22 Dec 2026)
    'y9-other-graphs',
  ].sort());
  for (const u of units) assert.equal(typeof u.preview, 'boolean', `${u.id} preview must be a boolean`);
});

// A unit whose wording says [optional, GCSE topic] must also say so to the student on its page.
// The sections labelled on 7 Dec 2026 are pinned here so a label cannot be dropped by accident.
const PREVIEW_SECTIONS = {
  'y8-standard-form': [4, 5],
  'y8-algebra-indices': [2, 3, 4, 5],
  'y8-3d-shapes': [3],
  'y8-scatter': [2, 3, 4],
  'y9-line-equations': [3, 4],
  'y9-quadratic-graphs': [5],
  'y9-transformations-combined': [3],
  'y9-algebra-proof': [1, 2, 3],
  'y9-combined-events': [2, 4],
  'y9-other-graphs': [4],
  'y9-percentage-multipliers': [4, 5],
  'y9-surds': [5],
};
const PREVIEW_NOTES = { 'y8-transformations': 'Invariant points', 'y9-quadratic-graphs': 'The turning point', 'y9-circle-properties': 'The names arc, sector' };
test('GCSE preview: every unit with a preview part says so on its page, and the labelled sections and notes are all there', () => {
  for (const u of units.filter((x) => x.status === 'live' && !x.preview && x.covers.includes('[optional, GCSE topic]'))) {
    assert.match(readFileSync(u.pageFile, 'utf8'), /optional, GCSE topic/i, `${u.id}: the wording has a [optional, GCSE topic] part but the page does not say so`);
  }
  const readPage = (id) => readFileSync(units.find((u) => u.id === id).pageFile, 'utf8').replace(/\r\n/g, '\n');
  const section = (html, number) => html.match(new RegExp('<h2>' + number + '\. [^<]*</h2>\n[^\n]*'))?.[0] ?? '';
  for (const [id, numbers] of Object.entries(PREVIEW_SECTIONS)) {
    const html = readPage(id);
    for (const number of numbers) {
      const labelled = section(html, number);
      assert.ok(labelled.includes(' (optional, GCSE topic)</h2>\n<p class="muted"><b>Optional, GCSE topic.</b> This section is GCSE work.'), `${id} section ${number} is not labelled`);
    }
    // Someone moving by headings must also hear that the matching questions are optional: 2 headings per section.
    assert.equal(html.split('(optional, GCSE topic)</h2>').length - 1, numbers.length * 2, `${id}: each labelled section and its Check heading say so, and no other heading does`);
    assert.doesNotMatch(html, /\(optional preview\)|GCSE preview|programme/i, `${id}: one phrase only, "optional, GCSE topic", and no "programme"`);
  }
  for (const [id, start] of Object.entries(PREVIEW_NOTES)) {
    const html = readPage(id);
    assert.ok(html.includes('<p class="muted"><b>Optional, GCSE topic.</b> ' + start), `${id} has no optional-GCSE-topic note`);
  }
});

// Owner decision, 22 Dec 2026: an optional section stays optional, and every later question that relies on it is optional too.
// The questions outside the optional sections, by number, that must say so (and must say so aloud).
const OPTIONAL_LATER_QUESTIONS = {
  'y8-3d-shapes': [24],
  'y8-algebra-indices': [24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  'y8-inequalities': [28, 29],
  'y8-scatter': [21, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  'y8-standard-form': [26, 29, 32, 33],
  'y8-transformations': [17, 27],
  'y9-3d-problems': [28],
  'y9-algebra-proof': [20, 21, 22, 24, 25, 26, 28, 29, 30],
  'y9-circle-properties': [6],
  'y9-combined-events': [20, 22, 23, 25, 27, 28, 29, 30],
  'y9-factorise': [28, 30],
  'y9-investigations': [26],
  'y9-line-equations': [21, 22, 26, 29, 32, 33, 34],
  'y9-other-graphs': [28, 29, 30],
  'y9-percentage-multipliers': [32, 34],
  'y9-quadratic-graphs': [13, 28, 29, 31, 34],
  'y9-simultaneous': [28, 30],
  'y9-surds': [32, 33, 36],
  'y9-transformations-combined': [17, 22, 25, 27, 29, 30],
};
test('every question that relies on an optional section is marked optional, on the page and aloud, and no other question is', () => {
  for (const u of units.filter((x) => x.status === 'live')) {
    const questions = readFileSync(u.pageFile, 'utf8').split(/<div class="q"[ >]/).slice(1).map((chunk) => chunk.match(/<p class="qtext"([^>]*)>([\s\S]*?)<\/p>/));
    const marked = questions.flatMap(([, , text], i) => (text.includes('Optional, GCSE topic') ? [i + 1] : []));
    assert.deepEqual(marked, OPTIONAL_LATER_QUESTIONS[u.id] ?? [], u.id);
    for (const number of marked) {
      const attributes = questions[number - 1][1];
      if (attributes.includes('data-say=')) assert.match(attributes, /data-say="Optional, GCSE topic\. /, `${u.id} question ${number} is not marked aloud`);
    }
  }
});

test('a unit is live only when it has a page; with none written, every unit is planned', () => {
  for (const u of units) assert.equal(u.status === 'live', u.pageFile.endsWith('page.html') && existsPage(u), `${u.id} status`);
});
function existsPage(u) {
  try { readFileSync(u.pageFile); return true; } catch { return false; }
}

test('the prerequisite box leaves out units that are not live, and disappears when none is live', () => {
  const topic = (id, needs, status) => ({ id, needs, status, unlocks: [], layer: 0 });
  const graph = new Map([
    ['base', topic('base', [], 'live')],
    ['soon', topic('soon', [], 'planned')],
    ['both', topic('both', ['base', 'soon'], 'live')],
    ['none', topic('none', ['soon'], 'live')],
  ]);
  assert.deepEqual(graphForLivePrereqs(graph, 'both').get('both').needs, ['base']);
  assert.equal(graphForLivePrereqs(graph, 'none'), null);
});

test('a KS2 mission a unit needs shows in "Before you start" as a link into the KS2 book, once the unit is live', async () => {
  const graph = await buildUnitGraph(units);
  assert.equal(renderLivePrereqs(graph, 'y7-ready').includes('<a href="../ks2/y6-ready-secondary.html">'), true);
  assert.match(renderLivePrereqs(graph, 'y7-place-value-decimals'), /<a href="\.\.\/ks2\/y6-decimals\.html">/, 'its KS2 prerequisites are live, so they are listed');
  // A unit whose needs are all KS3 units that are not live yet shows no box. Derived, so it never goes stale as units go live.
  const isLive = (id) => units.find((u) => u.id === id)?.status === 'live';
  const waiting = units.find((u) => u.needs.length && u.needs.every((n) => /^y[789]-/.test(n) && !isLive(n)));
  if (waiting) assert.equal(renderLivePrereqs(graph, waiting.id), '', `${waiting.id} needs only KS3 units that are not live yet, so the box is left out`);
});

test('the Start button goes after the lead paragraph and points at the first lesson section', () => {
  const html = '<p class="lead">Hello.</p><h2 id="s-1-first-idea">1. First idea</h2>';
  const out = addStartButton(html, 'y7-x', { book: 'ks3', cls: 'ks3-start', label: 'Start the unit' });
  assert.match(out, /<p class="ks3-start-wrap"><a class="ks3-start" href="#s-1-first-idea">Start the unit<\/a><\/p>/);
  assert.throws(() => addStartButton('<p class="lead">x</p>', 'y7-x', { book: 'ks3', cls: 'ks3-start', label: 'Go' }), /no "1\." lesson section/);
});

test('every glossary term is unique, and every unit word is in the glossary', () => {
  const ids = new Set(glossary.map((g) => g.id));
  assert.equal(ids.size, glossary.length);
  for (const u of units) for (const w of u.words) assert.ok(ids.has(w), `${u.id} word ${w}`);
});

// Rules for every live unit page (docs/ks3-plan.md sections 3 and 9, docs/ks3-authoring.md). Data checks here, not in a browser.
// A unit PR adds a folder and these tests pick it up: nothing here is a hand-kept list.
const live = units.filter((u) => u.status === 'live');
const questionsOf = (html) => html.split('<div class="q"').slice(1).map((chunk) => chunk.split(/<div class="q"|<\/section>/)[0]);
const ENTITIES = { radic: '√', minus: '-', times: '×', divide: '/', pound: '£', sup2: '^2', sup3: '^3', deg: '°', hellip: '...', amp: '&', quot: '"', lt: '<', gt: '>' };
const decode = (s) => s.replace(/&([a-z0-9]+);/gi, (m, name) => ENTITIES[name] ?? ' ');
const strip = (s) => decode(s.replace(/<[^>]+>/g, ' '));
// What the checker and the author both mean by "the same text": no spaces, a real minus, ^2 for a square.
const squash = (s) => decode(s).toLowerCase().replace(/²/g, '^2').replace(/\s+/g, '');
const numbersIn = (s) => strip(s).match(/\d+(?:\.\d+)?/g) ?? [];
const attrOf = (q, name) => decode(q.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? '');
const keysOf = (q) => splitList(attrOf(q, 'data-answers'));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The key as a whole token, not part of a longer number (so 6 is not found inside 16 or 0.6).
const tokenIn = (key, text) => new RegExp(`(?<![0-9.])${escapeRe(squash(key))}(?![0-9]|\\.[0-9])`).test(squash(text));
const ks2Live = new Set(ks2.filter((m) => m.status === 'live').map((m) => m.id));

for (const u of live) {
  const html = readFileSync(u.pageFile, 'utf8');
  const qs = questionsOf(html);
  const typed = qs.filter((q) => !q.includes('data-type="mc"'));
  const numberedSections = [...html.matchAll(/<h2[^>]*>(\d)\./g)].length;

  test(`${u.id}: page shape (year class, topic id, a lead paragraph, a "1." section, {unlocks})`, () => {
    assert.match(html, new RegExp(`<main class="book ks3 ks3-y${u.year}" data-book-page="topic" data-topic="${u.id}">`));
    assert.match(html, /<p class="lead">/);
    assert.match(html, /<h2[^>]*>1\./);
    assert.match(html, /\{unlocks\}/);
  });

  test(`${u.id}: structure (28 to 36 questions, a warm-up, 4 or 5 taught sections each with a worked and a faded example and a check set, Flip it, Spot the mistake, Always/sometimes/never with Explain it, Challenge, I can, a calculator tag)`, () => {
    const core = questionsOf(html.split('<h2>Push it!</h2>')[0]); // "Push it!" is extra, on top of the unit
    assert.ok(core.length >= 28 && core.length <= 36, `${core.length} questions`);
    assert.ok(numberedSections >= 4 && numberedSections <= 5, `${numberedSections} numbered sections`);
    assert.equal((html.match(/<div class="worked">/g) ?? []).length, numberedSections, 'one worked example per section');
    assert.equal((html.match(/<div class="worked faded">/g) ?? []).length, numberedSections, 'one faded example per section');
    assert.ok((html.match(/<details class="check-line">/g) ?? []).length >= numberedSections, 'a faded example hides its answer in "Check my answer"');
    assert.ok((html.match(/<section class="ckw">/g) ?? []).length >= numberedSections + 4, 'a check set after each section, plus warm-up, Spot the mistake, Always/sometimes/never and Challenge');
    assert.equal((html.match(/<section class="flip-section">/g) ?? []).length, 1);
    assert.match(html, /<div class="flip-grid">/);
    for (const heading of ['Warm-up', 'Spot the mistake', 'Always, sometimes or never\\?', 'Challenge']) assert.match(html, new RegExp(`<h2>${heading}`), heading);
    assert.match(html, /Explain it:/);
    assert.ok((html.match(/<ul class="ican"[^>]*>[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) ?? []).length >= 4, 'an I can list');
    assert.match(html.match(/<ul class="ican"[^>]*>[\s\S]*?<\/ul>/)[0], /data-checklist="ican-[a-z0-9-]+"[\s\S]*type="checkbox"/, 'the I can items are tickable and saved');
    assert.match(html, /qtag-calc">(Non-calculator|Calculator)</, 'at least one question carries a calculator tag');
    const warmUp = html.split('<section class="ckw">')[1].split('</section>')[0];
    assert.equal(questionsOf(warmUp).length, 3, 'the warm-up has 3 questions');
    assert.doesNotMatch(html, /<h[456]/, 'headings stay h2 and h3');
  });

  test(`${u.id}: every question has clues and a worked answer, and a typed answer appears in its own solution`, () => {
    qs.forEach((q, i) => {
      assert.match(q, /<ol class="ladder">/, `question ${i + 1} has no clues`);
      assert.match(q, /<div class="solution">/, `question ${i + 1} has no worked answer`);
      if (q.includes('data-type="mc"')) return;
      const keys = keysOf(q);
      assert.ok(keys.length, `a typed question has no data-answers: ${strip(q).slice(0, 60)}`);
      const solution = q.split('<div class="solution">')[1];
      assert.ok(keys.some((k) => tokenIn(k, solution)), `answer ${keys} is not in its solution`);
      assert.match(attrOf(q, 'data-mode'), /^(value|exact)$/, `question ${i + 1} needs data-mode value or exact`);
    });
  });

  test(`${u.id}: every typed question has wrong-answer messages, and none of them is a right answer`, () => {
    for (const q of typed) {
      const keys = keysOf(q);
      assert.match(q, /<ul class="wrong">/, `no wrong-answer messages for answer ${keys}`);
      for (const [, list] of q.matchAll(/data-if="([^"]+)"/g)) for (const wrong of splitList(decode(list))) assert.ok(!keys.includes(wrong), `a wrong answer equals the key ${keys}`);
    }
  });

  test(`${u.id}: multiple choice has 3 options, one right, each wrong one explained`, () => {
    for (const q of qs.filter((x) => x.includes('data-type="mc"'))) {
      const opts = q.split('<ul class="options">')[1].split('</ul>')[0].match(/<li[^>]*>/g);
      assert.equal(opts.length, 3, strip(q).slice(0, 50));
      assert.equal(opts.filter((o) => o.includes('data-correct')).length, 1);
      assert.equal(opts.filter((o) => /data-why="[^"]{10,}"/.test(o)).length, 2, 'each wrong option needs a real data-why');
    }
  });

  test(`${u.id}: a typed question about significant figures or decimal places is exact mode and rejects the answer with a zero added`, () => {
    for (const q of typed) {
      if (!/significant figure|decimal place/i.test(q.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)[1])) continue;
      const keys = keysOf(q);
      assert.equal(attrOf(q, 'data-mode'), 'exact', `rounding question must use data-mode exact: ${strip(q).slice(0, 60)}`);
      for (const key of keys.filter((k) => /^\d*\.?\d+$/.test(k))) assert.ok(!matches(`${key}0`, keys, 'exact'), `${key}0 is accepted for ${keys}`);
    }
  });

  test(`${u.id}: the real answer checker accepts every listed answer (also typed as "x = ...") and rejects every wrong-answer value`, () => {
    for (const q of typed) {
      const keys = keysOf(q);
      const mode = attrOf(q, 'data-mode');
      for (const key of keys) {
        assert.ok(matches(key, keys, mode), `${key} is not accepted for ${keys}`);
        if (/^-?[0-9.]+$/.test(key)) assert.ok(matches(`x = ${key}`, keys, mode), `x = ${key} is not accepted`);
      }
      for (const [, list] of q.matchAll(/data-if="([^"]+)"/g)) for (const wrong of splitList(decode(list))) assert.ok(!matches(wrong, keys, mode, '', { simplified: true }), `the checker accepts the wrong answer ${wrong} for ${keys}`);
    }
  });

  test(`${u.id}: a question that says "as a percentage" or "as a decimal" rejects the form it shows`, () => {
    for (const q of typed) {
      const qtext = q.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)[1];
      const plain = decode(qtext.replace(/\{frac:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, ' '));
      const shown = /\bWrite (.+?) as an? (?:percentage|decimal)\b/.exec(plain)?.[1].trim();
      if (!shown || /[a-z]/i.test(shown)) continue;
      assert.ok(!matches(shown, keysOf(q), attrOf(q, 'data-mode')), `the question's own form ${shown} is accepted for ${keysOf(q)}`);
    }
  });

  test(`${u.id}: no clue and no figure title or description gives the answer away (plan section 9, rule 2)`, () => {
    for (const q of typed) {
      const hints = q.match(/<ol class="ladder">[\s\S]*?<\/ol>/)[0];
      const picture = (q.match(/<(?:title|desc)[^>]*>[\s\S]*?<\/(?:title|desc)>/g) ?? []).join(' ');
      for (const key of keysOf(q)) {
        assert.ok(!tokenIn(key, hints), `a clue contains the answer ${key}: ${strip(hints).slice(0, 80)}`);
        assert.ok(!tokenIn(key, picture), `a figure title or description contains the answer ${key}`);
      }
    }
  });

  test(`${u.id}: a check question never repeats the numbers of the worked or faded example above it (rule 3)`, () => {
    let exampleNumbers = [];
    for (const part of html.split('<section')) {
      if (part.includes('class="worked"')) {
        exampleNumbers = [...part.matchAll(/<div class="worked[^"]*"><h3>[^<]*<\/h3><p>([\s\S]*?)<\/p>/g)].map((m) => numbersIn(m[1]).sort().join(' '));
      } else if (part.startsWith(' class="ckw"') && exampleNumbers.length) {
        for (const q of questionsOf(part)) {
          const own = numbersIn(q.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)[1]);
          if (own.length >= 2) assert.ok(!exampleNumbers.includes(own.sort().join(' ')), `a check question reuses the example's numbers: ${strip(q).slice(0, 70)}`);
        }
        exampleNumbers = [];
      }
    }
  });


  // ---- Pilot review rules (30 Nov 2026) ----
  const challenge = html.split('<h2>Challenge')[1]?.split('</section>')[0] ?? '';
  const spot = html.split('<h2>Spot the mistake')[1]?.split('</section>')[0] ?? '';
  const sometimes = html.split('<h2>Always, sometimes or never?')[1]?.split('</section>')[0] ?? '';
  const textWithoutNb = (s2) => strip(s2.replace(/\{nb:(?:[^{}]|\{[^}]*\})*\}/g, ' '));

  test(`${u.id}: short expressions in a question or a key are written {nb:...} so they never break across lines`, () => {
    for (const [, inner] of html.matchAll(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/g)) assert.doesNotMatch(textWithoutNb(inner), /\S (\+|-|\u00d7|\/|=) \S/, `an expression is not wrapped: ${strip(inner).slice(0, 80)}`);
    for (const [, inner] of html.matchAll(/<div class="key[^"]*">([\s\S]*?)<\/div>/g)) assert.doesNotMatch(textWithoutNb(inner), /\S (\+|-|\u00d7|\/|=) \S/, `an expression is not wrapped: ${strip(inner).slice(0, 80)}`);
  });

  test(`${u.id}: every worked example says "because"; a key idea is short (75 words or fewer)`, () => {
    for (const [, block] of html.matchAll(/<div class="worked">([\s\S]*?)<\/ol><\/div>/g)) assert.match(block, /because/i, 'a worked example with no "because"');
    for (const [, inner] of html.matchAll(/<div class="key"(?:\s[^>]*)?>([\s\S]*?)<\/div>/g)) assert.ok(strip(inner).split(/\s+/).filter(Boolean).length <= 75, `a key is too long: ${strip(inner).slice(0, 60)}`);
  });

  test(`${u.id}: Spot the mistake options are about the same length, so the longest is not the answer`, () => {
    for (const q of questionsOf(spot)) {
      const lengths = [...q.split('<ul class="options">')[1].split('</ul>')[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => strip(m[1]).replace(/\s+/g, ' ').trim().length);
      assert.equal(lengths.length, 3);
      assert.ok((Math.max(...lengths) - Math.min(...lengths)) / Math.max(...lengths) <= 0.25, `option lengths ${lengths} in: ${strip(q).slice(0, 50)}`);
    }
  });

  test(`${u.id}: Always/sometimes/never keeps its fixed order, and not every answer is "Sometimes"`, () => {
    const answers = [];
    for (const q of questionsOf(sometimes).filter((x) => x.includes('data-type="mc"'))) {
      assert.match(q, /data-fixed-order/);
      const items = [...q.split('<ul class="options">')[1].split('</ul>')[0].matchAll(/<li([^>]*)>([^<]*)<\/li>/g)];
      assert.deepEqual(items.map((m) => m[2]), ['Always', 'Sometimes', 'Never']);
      answers.push(items.find((m) => m[1].includes('data-correct'))[2]);
    }
    assert.ok(answers.some((a) => a !== 'Sometimes'), `every answer is Sometimes: ${answers}`);
  });

  test(`${u.id}: every list item is opened and closed once (equal counts of <li and </li>)`, () => {
    assert.equal((html.match(/<li[\s>]/g) ?? []).length, (html.match(/<\/li>/g) ?? []).length);
  });

  test(`${u.id}: the Challenge set carries a Challenge or Problem badge on each question and at least one Problem; Explain it has a "Did you say" list`, () => {
    for (const q of questionsOf(challenge)) assert.match(q, /<span class="qtag qtag-challenge">(Challenge|Problem)<\/span>/);
    assert.match(challenge, /qtag-challenge">Problem</, 'no Problem in the Challenge set');
    assert.match(html, /Write one or two sentences first\. Then open Check my answer\./);
    assert.match(html, /Did you say&hellip;\?<\/p><ul class="say-list" data-checklist="say-/);
  });

  test(`${u.id}: links back to KS2 go to live KS2 missions, and every {term:...} word is defined`, () => {
    for (const [, id] of html.matchAll(/href="\.\.\/ks2\/([a-z0-9-]+)\.html"/g)) assert.ok(ks2Live.has(id), `link to ${id}`);
    const glossaryIds = new Set(glossary.map((g) => g.id));
    for (const [, id] of html.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(glossaryIds.has(id), `unknown term ${id}`);
  });

  test(`${u.id}: tone (no "just", "simply", "easy" or "obviously", no exclamation marks, no mascots, no cheering)`, () => {
    const text = strip(html);
    assert.doesNotMatch(text, /\b(just|simply|easy|obviously)\b/i);
    assert.doesNotMatch(text, /\b(Pip|Dot|Captain Count)\b/);
    assert.doesNotMatch(text.replace('Push it!', ''), /!/, 'exclamation marks'); // the "Push it!" heading is the one exception (decision, 23 Dec 2026)
    assert.doesNotMatch(text, /\b(awesome|amazing|fantastic|well done|yay|super)\b/i);
  });
}

test('the hub lists every unit once, with its title and blurb', () => {
  const html = readFileSync(new URL('../public/courses/ks3/index.html', import.meta.url), 'utf8');
  const rows = [...html.matchAll(/<li class="ks3-card [^"]*" data-unit="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(rows.length, units.length);
  assert.deepEqual([...rows].sort(), [...unitIds].sort());
  const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  for (const u of units) {
    assert.ok(html.includes(escape(u.title)), `${u.id} title`);
    assert.ok(html.includes(bindThousandsInText(escape(u.blurb))), `${u.id} blurb`); // the build makes a thousands space a no-break space
  }
  assert.equal((html.match(/class="ks3-tag"/g) ?? []).length, 2, 'two whole units carry the GCSE preview tag');
});

test('the glossary page lists every term, links back to the units that teach it, and is in the sitemap and the search index', () => {
  const html = readFileSync(new URL('../public/courses/ks3/glossary.html', import.meta.url), 'utf8');
  for (const g of glossary) assert.ok(html.includes(`id="${g.id}"`), `${g.id} is missing from the glossary page`);
  assert.match(html, /Taught in:/);
  assert.match(html, /<meta name="robots"|<h1>The language of KS3 maths<\/h1>/);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  assert.ok(readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').includes('<loc>https://mathscourses.uk/courses/ks3/glossary</loc>'));
  // a term link in a unit points at an entry that exists
  const unit = readFileSync(new URL('../public/courses/ks3/y7-ready.html', import.meta.url), 'utf8');
  for (const [, id] of unit.matchAll(/href="glossary\.html#([a-z0-9-]+)"/g)) assert.ok(html.includes(`id="${id}"`), `glossary entry ${id}`);
});

test('a unit page shows its place in the year ("Unit N of 32") and ends with the hub link and a next-unit link', () => {
  const html = readFileSync(new URL('../public/courses/ks3/y7-ready.html', import.meta.url), 'utf8');
  assert.match(html, /Year 7 &middot; Number &middot; Unit 1 of 32/);
  assert.match(html, /<a href="index.html">Back to the KS3 hub<\/a>/);
  // The next unit is a live unit's title (derived from the folders, so it changes as units go live).
  const next = html.match(/Next unit: ([^<]+)/);
  assert.ok(next, 'a next-unit link');
  assert.ok(units.some((u) => u.status === 'live' && u.id !== 'y7-ready' && next[1].trim() === u.title.replace(/&amp;/g, '&')), `"${next[1]}" is a live unit`);
  assert.match(html, /The Warm-up questions below check that base\./);
});

test('a year is split into three terms of near-equal length, the longer ones first, in order', () => {
  const ids = (n) => Array.from({ length: n }, (_, i) => `u${i}`);
  assert.deepEqual(TERMS, ['Autumn term', 'Spring term', 'Summer term']);
  assert.deepEqual(splitIntoTerms(ids(32)).map((run) => run.length), [11, 11, 10]);
  assert.deepEqual(splitIntoTerms(ids(30)).map((run) => run.length), [10, 10, 10]);
  assert.deepEqual(splitIntoTerms(ids(31)).map((run) => run.length), [11, 10, 10]);
  assert.deepEqual(splitIntoTerms(ids(32)).flat(), ids(32), 'nothing lost, nothing reordered');
});

const built = (path) => readFileSync(new URL(`../public/courses/ks3/${path}`, import.meta.url), 'utf8');
const questionsOnPage = (id) => (readFileSync(new URL(`../src/book/ks3/units/${id}/page.html`, import.meta.url), 'utf8').match(/<div class="q"/g) ?? []).length;

test('the scheme of work has every unit once, in syllabus order, each year in three terms, and is in the sitemap and the search index', () => {
  const html = built('scheme.html');
  const rows = [...html.matchAll(/<tr data-unit="([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual(rows, syllabusOrder());
  for (const year of YEARS) for (const block of ['Block 1 (autumn)', 'Block 2 (spring)', 'Block 3 (summer)']) assert.ok(html.includes(`${block}: units `), `${block} heading in Year ${year}`);
  assert.equal((html.match(/<h3 id="y\d-term-\d">/g) ?? []).length, 9);
  assert.match(html, /suggestion/);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  assert.ok(readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').includes('<loc>https://mathscourses.uk/courses/ks3/scheme</loc>'));
  assert.ok(built('search-index.json').includes('scheme.html'));
});

test('the answer keys hold every question of every live unit, are noindex and are not in the sitemap or the search index', () => {
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  assert.ok(!sitemap.includes('/key/'));
  assert.ok(!built('search-index.json').includes('key/y'));
  for (const year of YEARS) {
    const html = built(`key/y${year}.html`);
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
    const yearUnits = units.filter((u) => u.year === year && u.status === 'live');
    for (const u of yearUnits) {
      const rows = [...html.matchAll(new RegExp(`<tr id="${u.id}-q(\\d+)">`, 'g'))];
      assert.equal(rows.length, questionsOnPage(u.id), `${u.id}: one row per question`);
    }
    assert.equal((html.match(/<tr id="/g) ?? []).length, yearUnits.reduce((n, u) => n + questionsOnPage(u.id), 0));
    assert.doesNotMatch(html, /<td><b><\/b>/, 'no empty answer');
  }
});

test('the parents and teachers pages fill in every count and link the keys; the hub links both and the scheme', () => {
  const liveCount = units.filter((u) => u.status === 'live').length;
  for (const name of ['parents', 'teachers']) {
    const html = built(`${name}.html`);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.doesNotMatch(main, /\{[a-z-]+\}/, `${name}: an unfilled placeholder`);
    assert.doesNotMatch(main, /\bDBS\b/, 'no page names a background check');
    assert.match(html, new RegExp(`There are ${liveCount} units`));
  }
  const teachers = built('teachers.html');
  for (const year of YEARS) assert.ok(teachers.includes(`href="key/y${year}.html"`), `key link for Year ${year}`);
  const hub = built('index.html');
  for (const name of ['parents', 'teachers', 'scheme']) assert.ok(hub.includes(`href="${name}.html"`), `hub links ${name}`);
  assert.ok(hub.includes('href="../gcse/index.html"'), 'the hub points on to the GCSE book');
});