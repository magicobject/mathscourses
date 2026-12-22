// The KS2 book's source data: every mission folder is valid and the prerequisite graph builds.
// Plain Node tests, no browser: data checks belong here, not in Playwright (docs/ks2-plan.md section 7).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadMissions, loadGlossary, graphForLivePrereqs, KID_MAX, STRANDS, YEARS } from '../src/book/ks2/load.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';

const missions = await loadMissions();
const glossary = await loadGlossary();

test('the whole KS2 programme is mapped: at least 25 missions in every year', () => {
  for (const y of YEARS) assert.ok(missions.filter((m) => m.year === y).length >= 25, `Year ${y}`);
});

test('the prerequisite graph builds: no unknown mission, no cycle', () => {
  const graph = buildGraph(missions);
  assert.equal(graph.size, missions.length);
});

test('a mission never needs a later year', () => {
  const year = new Map(missions.map((m) => [m.id, m.year]));
  for (const m of missions) for (const n of m.needs) assert.ok(year.get(n) <= m.year, `${m.id} needs ${n}`);
});

test('every mission says what it covers and uses a known strand', () => {
  for (const m of missions) {
    assert.ok(m.covers && m.covers.length > 10, `${m.id} covers`);
    assert.ok(STRANDS[m.strand], `${m.id} strand`);
  }
});

test('every mission has a child-friendly hub line, short, and different from its curriculum wording', () => {
  for (const m of missions) {
    assert.ok(typeof m.kid === 'string' && m.kid.length >= 10 && m.kid.length <= KID_MAX, `${m.id} kid: ${m.kid}`);
    assert.notEqual(m.kid, m.covers, `${m.id} kid repeats covers`);
  }
});

test('the prerequisite box leaves out missions that are not live, and disappears when none is live', () => {
  const topic = (id, needs, status) => ({ id, needs, status, unlocks: [], layer: 0 });
  const graph = new Map([
    ['base', topic('base', [], 'live')],
    ['soon', topic('soon', [], 'planned')],
    ['both', topic('both', ['base', 'soon'], 'live')],
    ['none', topic('none', ['soon'], 'live')],
  ]);
  assert.deepEqual(graphForLivePrereqs(graph, 'both').get('both').needs, ['base']);
  assert.equal(graphForLivePrereqs(graph, 'none'), null);
  assert.deepEqual(graphForLivePrereqs(graph, 'base').get('base').needs, []);
  assert.deepEqual(graph.get('both').needs, ['base', 'soon'], 'the real graph is not changed');
});

test('every glossary term is unique, and every mission word is in the glossary', () => {
  const ids = new Set(glossary.map((g) => g.id));
  assert.equal(ids.size, glossary.length);
  for (const m of missions) for (const w of m.words) assert.ok(ids.has(w), `${m.id} word ${w}`);
});

// Rules for every live mission page (docs/ks2-plan.md section 3). Data checks here, not in a browser.
const live = missions.filter((m) => m.status === 'live');
const { readFileSync } = await import('node:fs');
const answerInClueAllowed = JSON.parse(readFileSync(new URL('./ks2-answer-in-clue-allowed.json', import.meta.url), 'utf8'));
const questionsOf = (html) => html.split('<div class="q"').slice(1).map((chunk) => chunk.split(/<div class="q"|<\/section>/)[0]);
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');

for (const m of live) {
  const html = readFileSync(m.pageFile, 'utf8');
  const qs = questionsOf(html);

  test(`${m.id}: page shape (year class, ≥20 questions, ≥4 check sets, one Flip it, Dot's mistake, I can)`, () => {
    assert.match(html, new RegExp(`<main class="book ks2 ks2-y${m.year}" data-book-page="topic" data-topic="${m.id}">`));
    assert.ok(qs.length >= 20, `${qs.length} questions`);
    assert.ok((html.match(/<section class="ckw">/g) ?? []).length >= 4);
    assert.equal((html.match(/<section class="flip-section">/g) ?? []).length, 1);
    assert.match(html, /Spot Dot/);
    assert.match(html, /<ul class="ican">/);
    assert.match(html, /\{unlocks\}/);
  });

  test(`${m.id}: every question has clues and a worked answer`, () => {
    qs.forEach((q, i) => {
      assert.match(q, /<ol class="ladder">/, `question ${i + 1} has no clues`);
      assert.match(q, /<div class="solution">/, `question ${i + 1} has no worked answer`);
    });
  });

  test(`${m.id}: typed answers appear in their own worked answer, and have wrong-answer messages`, () => {
    qs.filter((q) => !q.includes('data-type="mc"')).forEach((q) => {
      const key = q.match(/data-answers="([^"]+)"/)?.[1];
      assert.ok(key, `a typed question has no data-answers: ${strip(q).slice(0, 60)}`);
      const sol = strip(q.split('<div class="solution">')[1]);
      assert.ok(key.split(';').some((k) => new RegExp(`(^|[^0-9])${k.trim()}([^0-9]|$)`).test(sol)), `answer ${key} is not in its solution`);
      assert.match(q, /<ul class="wrong">/, `no wrong-answer messages for answer ${key}`);
      for (const [, wrong] of q.matchAll(/data-if="([^"]+)"/g)) assert.notEqual(wrong, key, `a wrong answer equals the key ${key}`);
    });
  });

  test(`${m.id}: multiple choice has 3 options, one right, each wrong one explained`, () => {
    qs.filter((q) => q.includes('data-type="mc"')).forEach((q) => {
      const opts = q.split('<ul class="options">')[1].split('</ul>')[0].match(/<li[^>]*>/g);
      assert.equal(opts.length, 3);
      assert.equal(opts.filter((o) => o.includes('data-correct')).length, 1);
      assert.equal(opts.filter((o) => o.includes('data-why="')).length, 2);
    });
  });

  // A screen reader reads a figure's title and description, and a child opens the clues: neither may say the answer
  // (docs/ks2-authoring.md, same rule as KS3). A key is matched as a whole token, so 6 is not found inside 16 or 0.6.
  // A match that is not the answer in that role (a clock number, a given value) goes in ks2-answer-in-clue-allowed.json,
  // with the mission, the answer, where it is, a snippet of that exact clue or description, and why.
  test(`${m.id}: no clue and no figure title or description gives the answer away`, () => {
    const squash = (s) => strip(s).toLowerCase().replace(/\s+/g, '');
    const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokenIn = (key, text) => new RegExp(`(?<![0-9.])${escapeRe(squash(key))}(?![0-9]|\\.[0-9])`).test(squash(text));
    const isAllowed = (answer, where, text) => answerInClueAllowed.some((a) => a.mission === m.id && a.answer === answer && a.where === where && squash(text).includes(squash(a.contains)));
    const giveaways = [];
    qs.filter((q) => !q.includes('data-type="mc"') && !/^[^>]*\sdata-order[\s>]/.test(q)).forEach((q) => {
      const keys = (q.match(/data-answers="([^"]+)"/)?.[1] ?? '').split(';').map((k) => k.trim()).filter(Boolean);
      const clues = [...(q.match(/<ol class="ladder">[\s\S]*?<\/ol>/)?.[0] ?? '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((c) => ['clue', c[1]]);
      const pictureParts = (q.match(/<(?:title|desc)[^>]*>[\s\S]*?<\/(?:title|desc)>/g) ?? []).map((p) => ['figure', p]);
      for (const key of keys) {
        for (const [where, text] of [...clues, ...pictureParts]) {
          if (tokenIn(key, text) && !isAllowed(key, where, text)) giveaways.push(`${where} contains the answer ${key}: ${strip(text).trim()}`);
        }
      }
    });
    assert.deepEqual(giveaways, []);
  });

  test(`${m.id}: no "just", "simply", "easy" or "obviously"`, () => {
    assert.doesNotMatch(strip(html), /\b(just|simply|easy|obviously)\b/i);
  });
}

test('the teachers page coverage tables list every mission once, each with its curriculum wording', () => {
  const html = readFileSync(new URL('../public/courses/ks2/teachers.html', import.meta.url), 'utf8');
  const rows = [...html.matchAll(/<tr data-mission="([^"]+)">/g)].map((m) => m[1]);
  assert.equal(rows.length, missions.length);
  assert.deepEqual([...rows].sort(), missions.map((m) => m.id).sort());
  assert.equal(new Set(rows).size, rows.length, 'a mission is listed twice');
  for (const m of missions) assert.ok(html.includes(m.covers.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')), `${m.id} covers wording`);
});

// Drag-or-buttons "put in order" questions (data-order, docs/ks2-authoring.md): the listed items are exactly the answer's
// items, they do not start in the answer's order, and every wrong-answer message is a different arrangement of the same items.
const orderQuestions = live.flatMap((m) => questionsOf(readFileSync(m.pageFile, 'utf8')).filter((q) => /^[^>]*\sdata-order[\s>]/.test(q)).map((q) => ({ id: m.id, q })));
const itemsOf = (text) => text.split(',').map((s) => s.trim());
const sameItems = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

test('at least two live missions use the put-in-order answer', () => {
  assert.ok(new Set(orderQuestions.map((o) => o.id)).size >= 2);
});

for (const { id, q } of orderQuestions) {
  const key = q.match(/data-answers="([^"]+)"/)[1].split(';')[0].trim();
  test(`${id}: order question "${key}" lists the answer's items, shuffled, with distinct wrong arrangements`, () => {
    assert.match(q, /data-mode="exact"/);
    assert.match(q, /data-ends="[a-z]+\|[a-z]+"/);
    const listed = [...q.split('<ul class="order-items">')[1].split('</ul>')[0].matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1]);
    assert.ok(listed.length >= 3 && listed.length <= 6, `${listed.length} items`);
    assert.ok(sameItems(listed, itemsOf(key)), 'items differ from the answer');
    assert.notDeepEqual(listed, itemsOf(key), 'the items start already in order');
    const wrongs = [...q.matchAll(/data-if="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(wrongs.length >= 2, 'needs at least two wrong-answer messages');
    assert.equal(new Set(wrongs).size, wrongs.length);
    for (const w of wrongs) assert.ok(sameItems(itemsOf(w), itemsOf(key)) && w !== key, `wrong arrangement "${w}"`);
    for (const alt of q.match(/data-answers="([^"]+)"/)[1].split(';')) assert.ok(sameItems(itemsOf(alt.trim()).map(Number), itemsOf(key).map(Number)), `alternative "${alt}"`);
  });
}

// What the order tool types into the answer box, run through the real checker: the key (and its alternatives) are right, the
// starting order and every written slip are wrong.
const { matches } = await import('../public/js/book-answer.mjs');
for (const { id, q } of orderQuestions) {
  const keys = q.match(/data-answers="([^"]+)"/)[1].split(';').map((k) => k.trim());
  test(`${id}: order question "${keys[0]}" is checked as intended`, () => {
    for (const key of keys) assert.ok(matches(key, keys, 'exact'), `key ${key}`);
    const start = [...q.split('<ul class="order-items">')[1].split('</ul>')[0].matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1]).join(', ');
    assert.ok(!matches(start, keys, 'exact'), `the starting order ${start} must be wrong`);
    for (const [, slip] of q.matchAll(/data-if="([^"]+)"/g)) assert.ok(!matches(slip, keys, 'exact'), `slip ${slip} must be wrong`);
  });
}

test('a bar model that says its bars are the same length has rows that add up to the same number', () => {
  const folder = new URL('../src/book/ks2/missions/', import.meta.url);
  let checked = 0;
  for (const { id } of missions.filter((m) => m.status === 'live')) {
    const source = readFileSync(new URL(`${id}/page.html`, folder), 'utf8');
    for (const [, bars, words] of source.matchAll(/data-manip="bar-model"[^>]*data-bars="([^"]*)" data-say="([^"]*)"/g)) {
      if (!/same (total )?length/.test(words)) continue;
      const totals = bars.split('|').map((row) => row.split(',').reduce((sum, part) => sum + Number(part.split(':')[1]), 0));
      assert.ok(totals.every((total) => Math.abs(total - totals[0]) < 1e-9), `${id}: ${bars}`);
      checked += 1;
    }
  }
  assert.ok(checked > 20, `only ${checked} bar models checked`);
});
