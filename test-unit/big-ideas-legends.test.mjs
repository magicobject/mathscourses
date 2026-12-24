import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLegends, renderLegends } from '../scripts/build-big-ideas-legends.mjs';
import { LEGENDS } from '../src/pages/big-ideas/legends.mjs';
import { loadStarters } from '../src/starters/load.mjs';

const startersBySlug = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));

test('the cards pass their own checks and are not all one verdict', () => {
  checkLegends(LEGENDS, startersBySlug);
  assert.ok(LEGENDS.filter((card) => card.verdict === 'True').length >= 3);
  assert.ok(LEGENDS.filter((card) => card.verdict === 'Legend' || card.verdict === 'Myth').length >= 3);
});

test('a card with no source, an unknown verdict, a tag or a missing story fails the build', () => {
  const [card] = LEGENDS;
  assert.throws(() => checkLegends([{ ...card, source: ' ' }], startersBySlug), /needs "source"/);
  assert.throws(() => checkLegends([{ ...card, verdict: 'Maybe' }], startersBySlug), /not a verdict/);
  assert.throws(() => checkLegends([{ ...card, answer: '<a>x</a>' }], startersBySlug), /plain text/);
  assert.throws(() => checkLegends([{ ...card, story: 'no-such-story' }], startersBySlug), /no lesson starter/);
  assert.throws(() => checkLegends([card, card], startersBySlug), /twice/);
});

test('every verdict is rendered folded away, with its source', () => {
  const html = renderLegends(LEGENDS, startersBySlug, (topic) => topic);
  assert.equal(html.split('<li class="bi-hook"').length - 1, LEGENDS.length);
  assert.equal(html.split('class="bi-source"').length - 1, LEGENDS.length);
  assert.ok(!html.includes('<details class="bi-guess" open'));
});
