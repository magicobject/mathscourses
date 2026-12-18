import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKILLS, RETIRED_SKILL_IDS, PILOT_WALK_TOPICS, PILOT_TOPIC_CHECKS } from '../src/book/skills.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { outlineTopicPage } from '../scripts/lessons-lib.mjs';

const topicById = new Map(TOPICS.map((topic) => [topic.id, topic]));
const outlineOf = (topicId) => outlineTopicPage(readFileSync(new URL(`../src/pages/courses/gcse/${topicId}.html`, import.meta.url), 'utf8'));

const allSkills = Object.entries(SKILLS).flatMap(([topicId, skills]) => skills.map((skill) => ({ topicId, ...skill })));

test('every skill list belongs to a live GCSE topic, and skill ids are unique, kebab-case and not retired', () => {
  const seenIds = new Set();
  for (const [topicId, skills] of Object.entries(SKILLS)) {
    assert.ok(topicById.has(topicId), `${topicId} is not a topic`);
    assert.equal(topicById.get(topicId).status, 'live', `${topicId} is not live`);
    assert.ok(skills.length > 0, `${topicId} has no skills`);
    for (const skill of skills) {
      assert.match(skill.id, /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, `${topicId}: bad skill id ${skill.id}`);
      const key = `${topicId}#${skill.id}`;
      assert.ok(!seenIds.has(key), `${key} is listed twice`);
      seenIds.add(key);
      assert.ok(!RETIRED_SKILL_IDS.includes(key), `${key} was retired and must not be reused`);
    }
  }
});

test('every skill has a plain label, a tier, an anchor on its page and an "I can" number that exists', () => {
  for (const skill of allSkills) {
    const where = `${skill.topicId}#${skill.id}`;
    assert.ok(skill.label.trim().length >= 10, `${where}: label is too short`);
    assert.ok(skill.tier === 'F' || skill.tier === 'H', `${where}: tier must be F or H`);
    const outline = outlineOf(skill.topicId);
    const section = outline.sections.find((candidate) => candidate.id === skill.anchor);
    assert.ok(section, `${where}: anchor ${skill.anchor} is not a section of ${skill.topicId}.html`);
    assert.ok(Number.isInteger(skill.can) && skill.can >= 1 && skill.can <= outline.checklist.length, `${where}: can ${skill.can} is not one of the ${outline.checklist.length} "I can" statements`);
    assert.equal(section.isHigher, skill.tier === 'H', `${where}: tier ${skill.tier} does not match whether the section ${skill.anchor} is Higher`);
  }
});

test('a Higher skill matches a Higher "I can" statement, and a Foundation one does not', () => {
  for (const skill of allSkills) {
    const statement = outlineOf(skill.topicId).checklist[skill.can - 1];
    const saysHigher = /^higher\b|\(higher\)/i.test(statement);
    assert.equal(saysHigher, skill.tier === 'H', `${skill.topicId}#${skill.id}: "I can" ${skill.can} ("${statement}") and tier ${skill.tier} disagree`);
  }
});

test('the placement walk set is the pilot topics plus every topic below them, and nothing else', () => {
  const needed = new Set();
  const visit = (topicId) => {
    if (needed.has(topicId)) return;
    needed.add(topicId);
    for (const earlier of topicById.get(topicId).needs) visit(earlier);
  };
  for (const topicId of PILOT_TOPIC_CHECKS) visit(topicId);
  assert.deepEqual([...needed].sort(), [...PILOT_WALK_TOPICS].sort());
});

test('every pilot topic check has at least four skills, so a check can cover each at least once', () => {
  for (const topicId of PILOT_TOPIC_CHECKS) {
    assert.ok(SKILLS[topicId].length >= 4, `${topicId} has too few skills`);
  }
});
