// The University Maths section (/university/, docs/university-maths-plan.md): the subject list, the map made from it, and the
// section as its own application of the site. Run with: node --test test-unit/university.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { appOfBuiltPath, appOfSourcePath, ownerOfSpec } from '../scripts/site-apps.mjs';
import { SMOKE_SPEC, testScopeFor } from '../scripts/test-scope.mjs';
import { bandOf, checkSubjects, renderBand, renderFirstTwoYearsDiagram, renderNeedsAndLeadsTo, subjectHref, titleLines, yearsLabel } from '../scripts/university-map.mjs';
import { BANDS, STATUSES, STRANDS, SUBJECTS } from '../src/book/university/subjects.mjs';
import { PREVIEW_ROBOTS, UNIVERSITY_PAGES } from '../src/book/university/pages.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const vocabulary = { strands: STRANDS, statuses: STATUSES, bands: BANDS };
const subjectCalled = (id) => SUBJECTS.find((subject) => subject.id === id);
/** The graph as the build makes it: `live` says which subjects have a page. */
const graphOf = (subjects, isLive = () => false) => buildGraph(subjects.map((subject) => ({ ...subject, requirement: subject.status, part: bandOf(subject, BANDS), flip: subject.question, status: isLive(subject.id) ? 'live' : 'planned' })), STRANDS);
const madeUp = (changes) => ({ id: 'made-up', title: 'Made up', years: [2, 2], status: 'option', strand: 'uni-algebra', needs: [], question: 'What?', about: 'A subject.', ...changes });

test('the subject list is sound, and has the eight year-1 subjects of the plan', () => {
  assert.doesNotThrow(() => checkSubjects(SUBJECTS, vocabulary));
  assert.doesNotThrow(() => graphOf(SUBJECTS));
  assert.equal(new Set(SUBJECTS.map(({ id }) => id)).size, SUBJECTS.length, 'an id is used twice');
  assert.deepEqual(SUBJECTS.filter((subject) => bandOf(subject, BANDS) === 1).map(({ id }) => id),
    ['foundations', 'analysis', 'linear-algebra', 'calculus', 'groups', 'probability-statistics', 'mechanics', 'programming']);
});

test('years are ranges, as docs/university-maths-syllabus.md found', () => {
  assert.equal(yearsLabel(subjectCalled('groups').years), 'Years 1 to 3');
  assert.equal(yearsLabel(subjectCalled('number-theory').years), 'Year 2 or 3');
  assert.equal(yearsLabel(subjectCalled('foundations').years), 'Year 1');
  assert.equal(subjectCalled('mechanics').status, 'option');
  assert.equal(subjectCalled('machine-learning').years[0], 3);
  assert.match(subjectCalled('calculus').about, /several variables/);
});

test('labels and needs found wrong in review stay right', () => {
  assert.equal(subjectCalled('further-linear-algebra').status, 'often-core');
  assert.equal(subjectCalled('statistical-inference').status, 'option');
  assert.equal(subjectCalled('rings-fields').status, 'option');
  assert.deepEqual(subjectCalled('general-relativity').needs, ['electromagnetism-relativity', 'calculus']);
  assert.equal(subjectCalled('logic-set-theory').question, 'Are there true statements that a given set of rules can never prove?');
});

test('a mistake in the subject list stops the build', () => {
  const others = [madeUp({ id: 'later', years: [3, 4] })];
  assert.throws(() => checkSubjects([madeUp({ needs: ['later'] }), ...others], vocabulary), /usually met later/);
  assert.throws(() => checkSubjects([madeUp({ years: [3, 2] })], vocabulary), /impossible years/);
  assert.throws(() => checkSubjects([madeUp({ status: 'maybe' })], vocabulary), /unknown status/);
  assert.throws(() => checkSubjects([madeUp({ strand: 'uni-nothing' })], vocabulary), /unknown strand/);
  assert.throws(() => checkSubjects([madeUp({ question: 'Is <b>this</b> plain?' })], vocabulary), /plain text/);
  assert.throws(() => graphOf([madeUp({ needs: ['nobody'] })]), /nobody/, 'an unknown subject');
  assert.throws(() => graphOf([madeUp({ id: 'one', needs: ['two'] }), madeUp({ id: 'two', needs: ['one'] })]), /cycl/i);
});

test('a subject links to its own page once that exists, and to its paragraph on the map until then', () => {
  const graph = graphOf(SUBJECTS, (id) => id === 'foundations');
  assert.equal(subjectHref(graph.get('foundations')), 'foundations.html');
  assert.equal(subjectHref(graph.get('analysis')), 'map.html#analysis');
  const links = renderNeedsAndLeadsTo(graph.get('analysis'), graph);
  assert.match(links, /<dt>It stands on<\/dt><dd><a href="foundations.html">Foundations and proof<\/a><\/dd>/);
  assert.match(links, /<dt>It leads to<\/dt><dd>[^\n]*map\.html#further-analysis/);
});

test('the map has one paragraph, with an address of its own, for every subject', () => {
  const graph = graphOf(SUBJECTS);
  const map = Object.keys(BANDS).map((band) => renderBand(Number(band), graph, STATUSES)).join('');
  for (const { id, title } of SUBJECTS) assert.equal(map.split(`id="${id}"`).length - 1, 1, title);
  assert.equal(map.split('<summary>What it needs and leads to</summary>').length - 1, SUBJECTS.length, 'folded away for each subject');
  for (const band of Object.keys(BANDS)) assert.ok(PAGE_SOURCES['map.html'].includes(`{band-${band}}`), `map.html shows band ${band}`);
});

test('the diagram of years 1 and 2 says in words what its lines show, and every title fits its box', () => {
  const graph = graphOf(SUBJECTS);
  const diagram = renderFirstTwoYearsDiagram(graph);
  assert.match(diagram, /role="img"/);
  const description = diagram.match(/<desc[^>]*>([^<]*)<\/desc>/)[1];
  assert.match(description, /Rings and fields needs Groups\./);
  const lineCount = diagram.split('class="uni-link"').length - 1;
  const linkCount = SUBJECTS.filter((subject) => bandOf(subject, BANDS) === 2).flatMap(({ needs }) => needs).length;
  assert.equal(lineCount, linkCount);
  for (const { title } of SUBJECTS.filter((subject) => bandOf(subject, BANDS) <= 2)) {
    assert.ok(titleLines(title).length <= 2, `${title}: more than two lines`);
    assert.equal(titleLines(title).join(' '), title);
  }
});

test('the section is its own application: a change to it runs only its own specs and the smoke set', () => {
  assert.equal(appOfBuiltPath('university/map.html'), 'university');
  assert.equal(appOfSourcePath('src/book/university/glossary/foundations.mjs'), 'university');
  assert.equal(appOfSourcePath('src/pages/university/index.html'), 'university');
  assert.equal(ownerOfSpec('university.spec.ts'), 'university');
  for (const files of [
    ['src/book/university/subjects.mjs', 'src/book/university/figures/foundations.mjs', 'src/pages/university/foundations.html'],
    ['scripts/build-university.mjs', 'scripts/university-map.mjs', 'public/css/book-university.css'],
    ['test/university.spec.ts', 'test/university-foundations.spec.ts', 'test/support/university-pages.ts'],
    ['test-unit/university.test.mjs', 'test-unit/university-pages.test.mjs', 'test-unit/support/university-pages.mjs'],
  ]) {
    assert.deepEqual(testScopeFor(files), { course: 'university', unitTests: 'test-unit/*.test.mjs', playwrightFilters: ['test/university', SMOKE_SPEC] }, files.join(', '));
  }
  assert.equal(testScopeFor(['src/pages/university/index.html', 'public/css/book.css']).course, 'all', 'with something shared');
});

test('the section is a hidden preview: every built page says noindex, no sitemap names one, and there are no answer keys', () => {
  const built = new URL('../public/university/', import.meta.url);
  const pages = readdirSync(built).filter((file) => file.endsWith('.html'));
  assert.deepEqual(pages.sort(), Object.keys(PAGE_SOURCES).sort());
  for (const page of pages) assert.ok(readFileSync(new URL(page, built), 'utf8').includes(`<meta name="robots" content="${PREVIEW_ROBOTS}">`), page);
  for (const page of UNIVERSITY_PAGES) assert.equal(page.robots, PREVIEW_ROBOTS, page.slug);
  for (const sitemap of ['sitemap.xml', 'sitemap-pages.xml']) assert.doesNotMatch(readFileSync(new URL(`../public/${sitemap}`, import.meta.url), 'utf8'), /\/university\//, sitemap);
  assert.equal(existsSync(new URL('key/', built)), false);
});
