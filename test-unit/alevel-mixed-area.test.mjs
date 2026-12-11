// The Year 2 plan (docs/alevel-pure-y2-plan.md, section 4): each topic's Exam style section has at least two
// mixed-area questions. A question counts as mixed-area when its question text ends with an "Also uses:" line
// (<span class="uses"><b>Also uses:</b> <a href="topic.html">...</a></span>) that links a live topic from a different
// strand (area) from the page's own topic. The strands come from src/book/alevel/topics.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOPICS } from '../src/book/alevel/topics.mjs';

const MINIMUM_MIXED_AREA_QUESTIONS = 2;
const topicById = new Map(TOPICS.map((topic) => [topic.id, topic]));
const yearTwoTopics = TOPICS.filter((topic) => topic.year === 2 && topic.status === 'live');

const readExamQuestions = (topicId) => {
  const source = readFileSync(new URL(`../src/pages/courses/a-level/${topicId}.html`, import.meta.url), 'utf8');
  const examStart = source.indexOf('<section class="exam-section">');
  assert.notEqual(examStart, -1, `${topicId}: no exam-section`);
  const exam = source.slice(examStart, source.indexOf('</section>', examStart));
  return exam.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"'));
};

const alsoUsesTopicIds = (questionBlock) => {
  const qtext = /<p class="qtext">([\s\S]*?)<\/p>/.exec(questionBlock)?.[1] ?? '';
  const span = /<span class="uses"><b>Also uses:<\/b>([\s\S]*?)<\/span>/.exec(qtext)?.[1] ?? '';
  return [...span.matchAll(/href="([a-z0-9-]+)\.html"/g)].map((match) => match[1]);
};

test('there are 26 live Year 2 topics', () => {
  assert.equal(yearTwoTopics.length, 26);
});

test('every "Also uses" link in an exam question goes to a live topic of a different strand', () => {
  const problems = [];
  for (const topic of yearTwoTopics) {
    readExamQuestions(topic.id).forEach((block, index) => {
      for (const linkedId of alsoUsesTopicIds(block)) {
        const linked = topicById.get(linkedId);
        if (!linked || linked.status !== 'live') problems.push(`${topic.id} question ${index + 1}: ${linkedId} is not a live topic`);
        else if (linked.strand === topic.strand) problems.push(`${topic.id} question ${index + 1}: ${linkedId} is in the same strand (${topic.strand})`);
      }
    });
  }
  assert.deepEqual(problems, []);
});

test(`each Year 2 topic's Exam style section has at least ${MINIMUM_MIXED_AREA_QUESTIONS} mixed-area questions`, () => {
  const shortfalls = yearTwoTopics
    .map((topic) => ({ id: topic.id, count: readExamQuestions(topic.id).filter((block) => alsoUsesTopicIds(block).length > 0).length }))
    .filter(({ count }) => count < MINIMUM_MIXED_AREA_QUESTIONS)
    .map(({ id, count }) => `${id}: ${count}`);
  assert.deepEqual(shortfalls, []);
});
