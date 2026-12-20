// KS1 rewards (docs/ks1-plan.md 4.4): a sparkle, a lit star and a chime, nothing manipulative, nothing in Calm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { feedbackKind, starJustEarned, shouldDrawSparkle, drawSparkle, SPARKLE_MAX_MS } from '../public/js/ks1-rewards.mjs';

test('feedback classes say right, have another go, or neither', () => {
  assert.equal(feedbackKind('q-feedback ok'), 'right');
  assert.equal(feedbackKind('q-feedback oops'), 'again');
  assert.equal(feedbackKind('q-feedback nearly'), null, 'nearly is not a wrong answer');
  assert.equal(feedbackKind('q-feedback oops', 'Type an answer first.'), null, 'an empty box is not a wrong answer');
  assert.equal(feedbackKind('q-feedback'), null);
  assert.equal(feedbackKind(null), null);
});

test('a star is earned only on the way from now to done', () => {
  assert.equal(starJustEarned('now', 'done'), true);
  assert.equal(starJustEarned('done', 'now'), false);
  assert.equal(starJustEarned('todo', 'now'), false);
  assert.equal(starJustEarned('done', 'done'), false);
  assert.equal(starJustEarned(undefined, 'done'), false);
});

test('the sparkle is not drawn at all in Calm', () => {
  assert.equal(shouldDrawSparkle(true), false);
  assert.equal(shouldDrawSparkle(false), true);
});

test('a sparkle is hidden from a screen reader, one at a time, and goes away within a second', () => {
  const kept = [];
  const question = { querySelector: () => (kept.length ? { remove: () => kept.pop() } : null), append: (n) => kept.push(n) };
  const doc = { createElement: () => ({ attrs: {}, setAttribute(n, v) { this.attrs[n] = v; }, remove() { kept.splice(kept.indexOf(this), 1); } }) };
  let delay = 0;
  drawSparkle(doc, question, { setTimeout: (_fn, ms) => { delay = ms; } });
  assert.equal(kept.length, 1);
  assert.equal(kept[0].attrs['aria-hidden'], 'true');
  drawSparkle(doc, question, { setTimeout: () => {} });
  assert.equal(kept.length, 1);
  assert.ok(delay <= 1000 && SPARKLE_MAX_MS <= 800);
});

const rewards = readFileSync(new URL('../public/js/ks1-rewards.mjs', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
const css = readFileSync(new URL('../public/css/ks1.css', import.meta.url), 'utf8');
test('the rewards code has no timers, scores, streaks, randomness or requests', () => {
  assert.doesNotMatch(rewards, /Math\.random|setInterval|localStorage|fetch\(|XMLHttpRequest|streak|score|leaderboard/i);
});

test('the sparkle is hidden in Calm and under reduced motion, ignores taps, and the lit star has a shine mark', () => {
  assert.match(css, /html\.ks1-calm \.ks1-sparkle\s*\{\s*display:\s*none/);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.ks1-sparkle\s*\{\s*display:\s*none/);
  assert.match(css, /\.ks1-sparkle\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.ks1-star\[data-state="done"\] \.ks1-shine\s*\{\s*display:\s*inline/);
});
