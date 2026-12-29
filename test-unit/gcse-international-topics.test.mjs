// A topic marked `internationalOnly` in src/book/topics.mjs is examined in International GCSE and not in English GCSE Maths.
// It has a page like any other topic, but it is no part of the English GCSE course: not on the map's steps, not in a study
// route, not in the diagnostic, not in a lesson plan, not in the printed books, and every link to it says what it is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { checkInternationalOnlyFlags } from '../scripts/international-only.mjs';
import { buildGraph, renderPracticeTopics, renderPyramid, renderUnlocks } from '../scripts/book-lib.mjs';
import { renderKnowMore } from '../scripts/know-more-lib.mjs';
import { planLessons, renderLessonIndex } from '../scripts/lessons-lib.mjs';
import { chapterOrder } from '../scripts/print/chapters.mjs';
import { glossaryForBook } from '../scripts/print/tier.mjs';
import { ROUTES, nextInRoute } from '../src/book/route.mjs';
import { SKILLS } from '../src/book/skills.mjs';
import { SPEC_REFS } from '../src/book/spec-refs.mjs';
import { TOPICS } from '../src/book/topics.mjs';

const LABEL = 'International GCSE only';
const node = (id, needs = [], extra = {}) => ({ id, title: `Title ${id}`, strand: 'a', strandName: 'Algebra', tier: 'H', status: 'live', needs, words: [], ...extra });
const graph = buildGraph([node('base'), node('english', ['base']), node('abroad', ['base', 'english'], { internationalOnly: true })]);
const internationalIds = TOPICS.filter((topic) => topic.internationalOnly).map((topic) => topic.id);
const built = (path) => readFileSync(new URL(`../public/courses/gcse/${path}`, import.meta.url), 'utf8');

test('the flag is true or left out, and no English GCSE topic may stand on an international one', () => {
  assert.doesNotThrow(() => checkInternationalOnlyFlags(graph));
  assert.throws(() => checkInternationalOnlyFlags(buildGraph([node('a', [], { internationalOnly: 'yes' })])), /internationalOnly "yes"/);
  assert.throws(() => checkInternationalOnlyFlags(buildGraph([node('a', [], { internationalOnly: true }), node('b', ['a'])])), /"b" needs "a"/);
});

test('the map keeps it off the numbered steps, in a labelled list that is never marked as the next topic', () => {
  const html = renderPyramid(graph);
  const [steps, extra] = html.split('</ol>');
  assert.doesNotMatch(steps, /data-topic-id="abroad"/);
  assert.match(extra, new RegExp(`<h3[^>]*>${LABEL}</h3>`));
  assert.match(extra, /data-topic-id="abroad"/);
  assert.match(extra, /data-progress-for="abroad"/);
  assert.doesNotMatch(extra, /data-needs/); // book.mjs marks "Ready for you" only on nodes with data-needs
  assert.doesNotMatch(renderPyramid(buildGraph([node('base')])), new RegExp(LABEL));
});

test('"What this unlocks" names it apart, and the print book leaves that line out', () => {
  const both = renderUnlocks('base', graph);
  assert.match(both, /<ul class="needs">[^]*english\.html[^]*<\/ul>/);
  assert.doesNotMatch(both.match(/<ul class="needs">[^]*?<\/ul>/)[0], /abroad/);
  assert.match(both, new RegExp(`<p data-print="">${LABEL}: <a href="abroad\\.html">Title abroad</a>`));
  const onlyInternational = renderUnlocks('english', graph);
  assert.match(onlyInternational, /^<aside class="bys unlocks" aria-labelledby="unlocks-title" data-print="">/);
  assert.doesNotMatch(onlyInternational, /<ul/);
});

test('"I want to know more" and the mixed-practice list label it, and practice does not tick it', () => {
  const panel = renderKnowMore('english', { deeper: 'x', next: { abroad: 'goes on.' }, subjects: [{ subject: 'Art', note: 'y' }] }, { course: 'gcse', graph });
  assert.match(panel, new RegExp(`Title abroad</a> \\(${LABEL}\\) &ndash; goes on\\.`));
  const practice = renderPracticeTopics(graph);
  assert.match(practice, new RegExp(`value="abroad"> Title abroad \\(${LABEL}\\)`));
  assert.match(practice, /value="english" checked> Title english</);
});

test('its own lesson plans say what they are, and no English plan looks ahead to it', () => {
  const page = { sections: [{ id: 's', title: '1. One', firstQuestion: 1, lastQuestion: 1, steps: [], keyIdea: '', questions: [] }], questionCount: 1, checklist: ['can'] };
  const context = { graph, glossaryById: new Map(), extensions: {}, outlineOf: () => page };
  const lesson = { title: 't', hook: 'h', notes: 'n', sections: ['s'], questions: '1' };
  const [own] = planLessons({ abroad: [lesson] }, context);
  assert.match(own.tierName, new RegExp(LABEL));
  assert.match(renderLessonIndex([own]), new RegExp(`Title abroad \\(${LABEL}\\)</h2>`));
  const [plan] = planLessons({ base: [lesson] }, context);
  assert.deepEqual(plan.plenary.links.map((link) => link.topicId).filter((id) => id !== 'base'), ['english']);
});

test('the printed GCSE books leave out its chapter and the words only it uses', () => {
  assert.deepEqual(chapterOrder(graph).map((topic) => topic.id), ['base', 'english']);
  const words = [{ id: 'x', level: 'H' }, { id: 'y', level: 'H', internationalOnly: true }];
  for (const tier of [null, 'foundation', 'higher']) assert.ok(!glossaryForBook(words, tier).some((word) => word.id === 'y'), String(tier));
  assert.ok(glossaryForBook(words, 'higher', new Set(['y'])).some((word) => word.id === 'y'), 'a word a chapter links stays');
});

test('the real international topics are in no route, skill or DfE statement list', () => {
  assert.deepEqual(internationalIds, ['differentiation']);
  for (const id of internationalIds) {
    for (const route of ROUTES) assert.ok(!route.weeks.flat().includes(id), `${id} is in route ${route.id}`);
    assert.equal(nextInRoute(id), null);
    for (const [name, list] of Object.entries({ SKILLS, SPEC_REFS })) assert.ok(!(id in list), `${id} is in ${name}`);
  }
});

test('the built pages: no diagnostic question, a labelled teacher row, search result and page, and the English course unchanged', () => {
  const searchIndex = JSON.parse(built('search-index.json'));
  for (const id of internationalIds) {
    assert.doesNotMatch(built('diagnostic.html'), new RegExp(id));
    assert.doesNotMatch(built('route.html'), new RegExp(`href="${id}["#]`));
    const lessonFiles = readdirSync(new URL('../public/courses/gcse/lessons/', import.meta.url)).filter((file) => file.endsWith('.html'));
    for (const plan of lessonFiles.filter((file) => file !== 'index.html' && !file.startsWith(`${id}-`))) assert.doesNotMatch(built(`lessons/${plan}`), new RegExp(`/${id}["#]`), plan);
    assert.match(built(`lessons/${id}-1.html`), new RegExp(`class="eyebrow">Teacher lesson plan[^<]*${LABEL}<`));
    assert.match(built('lessons/index.html'), new RegExp(`\\(${LABEL}\\)</h2>`));
    const row = built('teachers.html').match(new RegExp(`<tr><th scope="row"><a href="${id}">[^]*?</tr>`))[0];
    assert.match(row, new RegExp(`<td>${LABEL}</td>`));
    assert.match(searchIndex.find((entry) => entry.u === `${id}.html`).s, new RegExp(LABEL));
    const page = built(`${id}.html`);
    assert.match(page.slice(0, page.indexOf('class="crumbs"')), /English GCSE Maths does not (?:examine|include)/);
    assert.match(page, /<meta name="description" content="International GCSE maths:/);
    assert.ok(existsSync(new URL(`../public/courses/gcse/key/${id}.html`, import.meta.url)));
  }
});

test('the words only an international topic uses are labelled in the glossary', () => {
  const glossary = built('glossary.html');
  for (const id of ['differentiate', 'derivative']) {
    const entry = glossary.match(new RegExp(`<article [^>]*id="${id}"[^]*?</h3>`))[0];
    assert.match(entry, new RegExp(LABEL));
    assert.doesNotMatch(entry, /chip-higher/);
  }
});

test('every glossary link to an international topic is labelled, also under a word the English course uses', () => {
  const glossary = built('glossary.html');
  for (const id of internationalIds) {
    const links = glossary.match(new RegExp(`<a href="${id}">[^<]*</a>`, 'g')) ?? [];
    const labelled = glossary.match(new RegExp(`<a href="${id}">[^<]*</a> \\(${LABEL}\\)`, 'g')) ?? [];
    assert.ok(links.length > 0, id);
    assert.equal(labelled.length, links.length, id);
  }
});
