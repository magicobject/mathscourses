import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../src/book/alevel/topics.mjs';
import { TOPICS as FURTHER_TOPICS } from '../src/book/further/topics.mjs';
import { TOPICS as STATS_TOPICS } from '../src/book/stats/topics.mjs';
import { TOPICS as FSTATS_TOPICS } from '../src/book/fstats/topics.mjs';
import { TOPICS as MECH_TOPICS } from '../src/book/mech/topics.mjs';
import { TOPICS as FMECH_TOPICS } from '../src/book/fmech/topics.mjs';
import { addHeadingIds } from '../scripts/book-lib.mjs';

// Every live topic of the books below has one "Explain the idea" box (plan: docs/explain-it-plan.md, roll-out stage; owner, 23 Dec 2026).
// Add a book here when its roll-out batch merges.
const liveTopicIds = (topics) => (Array.isArray(topics) ? topics : Object.values(topics)).filter((topic) => topic.status === 'live').map((topic) => topic.id);
// KS3 units are folders (src/book/ks3/units/<id>/page.html); the two "Ready" check-ups are checks, not lessons, and have no box.
const ks3UnitIds = readdirSync(new URL('../src/book/ks3/units/', import.meta.url)).filter((id) => existsSync(new URL(`../src/book/ks3/units/${id}/page.html`, import.meta.url)) && !/^y\d-ready(-|$)/.test(id));
// KS2 missions are folders too (src/book/ks2/missions/<id>/page.html); the two "Ready" check-ups have no box. KS2 is spoken only (2 or 3 checklist points).
const ks2MissionIds = readdirSync(new URL('../src/book/ks2/missions/', import.meta.url)).filter((id) => existsSync(new URL(`../src/book/ks2/missions/${id}/page.html`, import.meta.url)) && !/^y\d-ready(-|$)/.test(id));
const BOOKS = [
  { name: 'GCSE', folder: 'gcse', topicIds: liveTopicIds(GCSE_TOPICS), minimumTopics: 47 },
  { name: 'A-level Pure', folder: 'a-level', topicIds: liveTopicIds(ALEVEL_TOPICS), minimumTopics: 48 },
  // Every Further Pure topic has a page (its status is worked out by the build from the page, not stored).
  { name: 'Further Pure', folder: 'further-pure', topicIds: FURTHER_TOPICS.map((topic) => topic.id), minimumTopics: 62 },
  { name: 'KS3', folder: 'ks3', topicIds: ks3UnitIds, minimumTopics: 92, sourcePath: (topicId) => `../src/book/ks3/units/${topicId}/page.html` },
  { name: 'KS2', folder: 'ks2', topicIds: ks2MissionIds, minimumTopics: 113, minimumPoints: 2, maximumPoints: 3, sourcePath: (topicId) => `../src/book/ks2/missions/${topicId}/page.html` },
  // The Statistics and Mechanics books: every topic has a page (the list is the topic list; glossary, boards, tables and data-set pages are not topics).
  { name: 'A-level Statistics', folder: 'a-level-statistics', topicIds: STATS_TOPICS.map((topic) => topic.id), minimumTopics: 16 },
  { name: 'Further Statistics', folder: 'further-statistics', topicIds: FSTATS_TOPICS.map((topic) => topic.id), minimumTopics: 33 },
  { name: 'A-level Mechanics', folder: 'a-level-mechanics', topicIds: MECH_TOPICS.map((topic) => topic.id), minimumTopics: 16 },
  { name: 'Further Mechanics', folder: 'further-mechanics', topicIds: FMECH_TOPICS.map((topic) => topic.id), minimumTopics: 31 },
];

const readSource = (book, topicId) => readFileSync(new URL(book.sourcePath ? book.sourcePath(topicId) : `../src/pages/courses/${book.folder}/${topicId}.html`, import.meta.url), 'utf8');
const boxOf = (html) => html.slice(html.indexOf('<section class="explain-idea"'), html.indexOf('</section>', html.indexOf('<section class="explain-idea"')));

for (const book of BOOKS) {
  test(`${book.name}: every live topic has exactly one Explain the idea box, just before "I can", for its own topic`, () => {
    assert.ok(book.topicIds.length >= book.minimumTopics);
    for (const topicId of book.topicIds) {
      const html = readSource(book, topicId);
      assert.equal((html.match(/<section class="explain-idea"/g) ?? []).length, 1, `${topicId}: one box`);
      assert.ok(html.includes(`id="explain-the-idea" data-explain="${topicId}"`), `${topicId}: data-explain is the topic id`);
      assert.match(html, /<\/section>\s*<section>\s*<div class="wrap narrow">\s*<h2>I can/, `${topicId}: "I can" follows the box`);
      const box = boxOf(html);
      const points = box.match(/<li>[\s\S]*?<\/li>/g) ?? [];
      const minimumPoints = book.minimumPoints ?? 3;
      const maximumPoints = book.maximumPoints ?? 4;
      assert.ok(points.length >= minimumPoints && points.length <= maximumPoints, `${topicId}: ${minimumPoints} to ${maximumPoints} checklist points, found ${points.length}`);
      // A point that no numbered section teaches (such as the Flip it idea of running a method backwards) may stand without a link; the rest must link.
      const linkedPoints = points.filter((point) => /class="explain-back" href="#s-[^"]+"/.test(point));
      assert.ok(linkedPoints.length >= points.length - 1 && linkedPoints.length >= minimumPoints, `${topicId}: at most one point without a link back`);
      assert.match(box, /class="explain-prompt"/, `${topicId}: prompt`);
      assert.match(box, /Use [^.]*(example|numbers|cubic)/i, `${topicId}: the prompt asks for an example with numbers`);
    }
  });

  test(`${book.name}: every "Look again" link goes to a heading that is on the same page`, () => {
    for (const topicId of book.topicIds) {
      const html = addHeadingIds(readSource(book, topicId));
      const box = html.slice(html.indexOf('<section class="explain-idea"'));
      for (const link of box.matchAll(/class="explain-back" href="#([^"]+)"/g)) {
        assert.ok(html.includes(`id="${link[1]}"`), `${topicId}: no heading with id ${link[1]}`);
      }
    }
  });

  test(`${book.name}: the boxes never use the banned filler words`, () => {
    for (const topicId of book.topicIds) {
      const html = readSource(book, topicId);
      const box = html.slice(html.indexOf('<section class="explain-idea"'), html.indexOf('<h2>I can'));
      assert.doesNotMatch(box, /\b(just|simply|easy|easily|obviously|clearly)\b/i, `${topicId}: filler word`);
      assert.doesNotMatch(box, /\b(top|bottom) number\b/i, `${topicId}: say numerator and denominator`);
    }
  });
}

for (const folder of ['a-level', 'further-pure', 'a-level-statistics', 'further-statistics', 'a-level-mechanics', 'further-mechanics']) {
  test(`the ${folder} front page has the button that clears ticks, answers and notes`, () => {
    const index = readFileSync(new URL(`../src/pages/courses/${folder}/index.html`, import.meta.url), 'utf8');
    assert.match(index, /<button type="button" class="btn btn-navy" data-reset-progress>Clear my ticks on this device<\/button>/);
  });
}

test('the KS3 hub has the button that clears ticks, answers and notes', () => {
  const build = readFileSync(new URL('../scripts/build-ks3.mjs', import.meta.url), 'utf8');
  assert.match(build, /<button type="button" class="btn btn-navy" data-reset-progress>Clear my ticks on this device<\/button>/);
});

test('KS2 is spoken only: its engine path has no notes box and never touches storage', () => {
  const engine = readFileSync(new URL('../public/js/book-explain.mjs', import.meta.url), 'utf8');
  assert.match(engine, /SPOKEN_ONLY_BOOKS = new Set\(\['ks2'\]\)/);
  const spokenPart = engine.slice(engine.indexOf('function wireSpokenOnly'), engine.indexOf('function wireWithNotes'));
  assert.doesNotMatch(spokenPart, /textarea|localStorage|saveTopic|readNotesStore|storage/);
  assert.match(engine.slice(engine.indexOf('export function enhanceExplain'), engine.indexOf('function wireSpokenOnly')), /const storage = spokenOnly \? null : browserStorage\(\)/);
});
