import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOPICS } from '../src/book/topics.mjs';
import { addHeadingIds } from '../scripts/book-lib.mjs';

// Every live GCSE topic has one "Explain the idea" box (plan: docs/explain-it-plan.md, roll-out stage; owner, 23 Dec 2026).
const liveTopicIds = (Array.isArray(TOPICS) ? TOPICS : Object.values(TOPICS)).filter((topic) => topic.status === 'live').map((topic) => topic.id);

const readSource = (topicId) => readFileSync(new URL(`../src/pages/courses/gcse/${topicId}.html`, import.meta.url), 'utf8');

test('every live GCSE topic has exactly one Explain the idea box, just before "I can", for its own topic', () => {
  assert.ok(liveTopicIds.length >= 47);
  for (const topicId of liveTopicIds) {
    const html = readSource(topicId);
    assert.equal((html.match(/<section class="explain-idea"/g) ?? []).length, 1, `${topicId}: one box`);
    assert.ok(html.includes(`id="explain-the-idea" data-explain="${topicId}"`), `${topicId}: data-explain is the topic id`);
    assert.match(html, /<\/section>\s*<section>\s*<div class="wrap narrow">\s*<h2>I can/, `${topicId}: "I can" follows the box`);
    const box = html.slice(html.indexOf('<section class="explain-idea"'), html.indexOf('</section>', html.indexOf('<section class="explain-idea"')));
    const points = box.match(/<li>[\s\S]*?<\/li>/g) ?? [];
    assert.ok(points.length >= 3 && points.length <= 4, `${topicId}: 3 or 4 checklist points, found ${points.length}`);
    // A point that no numbered section teaches (such as the Flip it idea of running a method backwards) may stand without a link; the rest must link.
    const linkedPoints = points.filter((point) => /class="explain-back" href="#s-[^"]+"/.test(point));
    assert.ok(linkedPoints.length >= points.length - 1 && linkedPoints.length >= 3, `${topicId}: at most one point without a link back`);
    assert.match(box, /class="explain-prompt"/, `${topicId}: prompt`);
    assert.match(box, /Use (an )?examples?/i, `${topicId}: the prompt asks for an example`);
  }
});

test('every "Look again" link goes to a heading that is on the same page', () => {
  for (const topicId of liveTopicIds) {
    const html = addHeadingIds(readSource(topicId));
    const box = html.slice(html.indexOf('<section class="explain-idea"'));
    for (const link of box.matchAll(/class="explain-back" href="#([^"]+)"/g)) {
      assert.ok(html.includes(`id="${link[1]}"`), `${topicId}: no heading with id ${link[1]}`);
    }
  }
});

test('the boxes never use the banned filler words', () => {
  for (const topicId of liveTopicIds) {
    const html = readSource(topicId);
    const box = html.slice(html.indexOf('<section class="explain-idea"'), html.indexOf('<h2>I can'));
    assert.doesNotMatch(box, /\b(just|simply|easy|easily|obviously|clearly)\b/i, `${topicId}: filler word`);
    assert.doesNotMatch(box, /\b(top|bottom) number\b/i, `${topicId}: say numerator and denominator`);
  }
});
