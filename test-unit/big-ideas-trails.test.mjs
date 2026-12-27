import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS_A_TRAIL_NEEDS, builtPathOfCoursePage, checkTrails, levelsOf, renderTrail, renderTrailList } from '../scripts/build-big-ideas-trails.mjs';
import { allQuestions, questionPages } from '../scripts/question-contexts-lib.mjs';
import { BIG_IDEAS_TRAILS, trailPageId } from '../src/pages/big-ideas/pages.mjs';
import { TRAIL_COURSE_NAMES, TRAIL_LEVELS, TRAILS } from '../src/pages/big-ideas/trails.mjs';

const questions = allQuestions();
const question = (course, page, contexts, text = `A question on ${page}`) => ({ course, page, contexts, text });
const threeLevels = [
  question('ks2', 'y6-mean', ['cycling'], 'A ride of 16 km.'),
  question('ks3', 'y8-real-graphs', ['cycling']),
  question('ks3', 'y8-real-graphs', ['cycling money']),
  question('gcse', 'ratio', ['cycling']),
  question('gcse', 'ratio', ['money']),
].map((each) => ({ ...each, contexts: each.contexts.flatMap((ids) => ids.split(' ')) }));
const cycling = { id: 'cycling', context: 'cycling', interest: 'Cycling', about: 'cycling', heading: 'Cycling', description: 'About cycling.', tastes: {}, idea: { title: 'A wheel', text: 'It turns.' } };

test('the list of trails passes its own checks against the course questions', () => {
  checkTrails(TRAILS, questions);
  assert.ok(TRAILS.length >= 4);
  assert.deepEqual(BIG_IDEAS_TRAILS.map((page) => page.id), TRAILS.map((trail) => trailPageId(trail.id)));
});

test('each trail\'s page source has the trail\'s heading as its one main heading, and a place for the trail', () => {
  for (const trail of TRAILS) {
    const source = readFileSync(new URL(`../src/pages/big-ideas/${trailPageId(trail.id)}.html`, import.meta.url), 'utf8');
    assert.deepEqual([...source.matchAll(/<h1>([^<]*)<\/h1>/g)].map((match) => match[1]), [trail.heading], trail.id);
    assert.ok(source.includes('<div data-bi-trail></div>'), trail.id);
  }
});

test('every course that can hold a tagged question belongs to exactly one level and has a name', () => {
  const inALevel = TRAIL_LEVELS.flatMap((level) => level.courses);
  assert.equal(new Set(inALevel).size, inALevel.length);
  for (const course of new Set(questionPages().map((page) => page.course))) {
    assert.ok(inALevel.includes(course), `${course} is in no level`);
    assert.ok(TRAIL_COURSE_NAMES[course], `${course} has no name`);
  }
});

test('a trail lists each page once, with only the questions tagged for it, youngest level first', () => {
  const levels = levelsOf(cycling, threeLevels);
  assert.deepEqual(levels.map((level) => level.id), ['primary', 'lower-secondary', 'gcse']);
  assert.deepEqual(levels[1].pages.map((page) => [page.coursePage, page.questions.length]), [['ks3/y8-real-graphs', 2]]);
  assert.deepEqual(levels[2].pages.map((page) => [page.coursePage, page.questions.length]), [['gcse/ratio', 1]]);
});

test('a question tagged with a narrower context is on the wider trail, and not the other way round', () => {
  const sport = { ...cycling, id: 'sport', context: 'sport' };
  assert.equal(levelsOf(sport, threeLevels).length, 3);
  assert.equal(levelsOf(cycling, [question('gcse', 'ratio', ['sport'])]).length, 0);
});

test('a trail with too few levels, an unknown context or page, a tag, or a question that is not the course\'s own fails the build', () => {
  assert.equal(LEVELS_A_TRAIL_NEEDS, 3);
  assert.throws(() => checkTrails([cycling], threeLevels.slice(0, 3)), /at 2 levels and needs 3/);
  assert.throws(() => checkTrails([{ ...cycling, context: 'unicycling' }], threeLevels), /no context called/);
  assert.throws(() => checkTrails([{ ...cycling, idea: { ...cycling.idea, page: 'no-such-page' } }], threeLevels), /no Big Ideas page/);
  assert.throws(() => checkTrails([{ ...cycling, idea: { title: 'A wheel', text: '<b>It</b> turns.' } }], threeLevels), /plain text/);
  assert.throws(() => checkTrails([{ ...cycling, about: '' }], threeLevels), /needs "about"/);
  assert.throws(() => checkTrails([cycling, cycling], threeLevels), /twice/);
  assert.throws(() => checkTrails([{ ...cycling, tastes: { primary: { page: 'ks2/y6-mean', text: 'A ride of 17 km.' } } }], threeLevels), /not the exact words/);
  assert.throws(() => checkTrails([{ ...cycling, tastes: { primary: { page: 'ks2/y3-clocks', text: 'A ride of 16 km.' } } }], threeLevels), /has no question about it/);
  assert.throws(() => checkTrails([{ ...cycling, tastes: { 'a-level': { page: 'a-level/suvat', text: 'x' } } }], threeLevels), /has no tagged questions/);
  assert.throws(() => checkTrails([{ ...cycling, tastes: { primary: { page: 'ks2/y6-mean', text: 'Fish & chips' } } }], [...threeLevels, question('ks2', 'y6-mean', ['cycling'], 'Fish & chips')]), /bare "&"/);
  checkTrails([{ ...cycling, tastes: { primary: { page: 'ks2/y6-mean', text: 'A ride of 16 km.', where: 'Near the end.' } } }], threeLevels);
});

test('a trail is rendered with a link to every page, the question to try, the count of questions and the idea', () => {
  const trail = { ...cycling, tastes: { primary: { page: 'ks2/y6-mean', text: 'A ride of 16 km.' } }, idea: { title: 'A wheel', text: 'It turns.', page: 'hex-colours' } };
  const html = renderTrail(trail, threeLevels, (coursePage) => `Title of ${coursePage}`, [{ id: 'hex-colours', navLabel: 'Hex colours' }]);
  for (const href of ['../courses/ks2/y6-mean.html', '../courses/ks3/y8-real-graphs.html', '../courses/gcse/ratio.html', 'hex-colours.html', '#primary', '#gcse', '#idea']) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
  assert.ok(html.includes('<p>A ride of 16 km.</p>'));
  assert.ok(!html.includes('undefined'));
  assert.ok(html.includes('Answer it on the page: Title of ks2/y6-mean'));
  assert.ok(html.includes('(2 questions)') && html.includes('(1 question)'));
  assert.equal(html.split('<h3>One to try</h3>').length - 1, 1);
  assert.ok(!html.includes('<details'), 'a trail prints no answer, folded or not');
});

test('a level that draws on several courses names the course of each page', () => {
  const several = [...threeLevels, question('a-level-mechanics', 'suvat', ['cycling']), question('further-mechanics', 'power', ['cycling'])];
  const html = renderTrail(cycling, several, (coursePage) => coursePage);
  assert.ok(html.includes('>A-level Mechanics: a-level-mechanics/suvat</a>'));
  assert.ok(html.includes('>Further Mechanics: further-mechanics/power</a>'));
  assert.ok(html.includes('>gcse/ratio</a>'));
});

test('a University Maths page is linked where it is built, outside the courses folder', () => {
  assert.equal(builtPathOfCoursePage('university/mechanics'), 'university/mechanics.html');
  assert.equal(builtPathOfCoursePage('gcse/ratio'), 'courses/gcse/ratio.html');
});

test('the list of trails links to every trail page', () => {
  const html = renderTrailList(TRAILS);
  for (const trail of TRAILS) assert.ok(html.includes(`href="trail-${trail.id}.html"`), trail.id);
});
