// The roadmap ({roadmap}): the lesson sections, linked, each with an optional one-line aim (scripts/book-lib.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderRoadmap } from '../scripts/book-lib.mjs';

const page = `{roadmap}<h2 id="s-warm">Warm-up</h2><h2 id="s-1-a">1. Adding fractions</h2>
<p class="aim">Same-sized parts first.</p><h2 id="s-2-b">2. Multiplying fractions</h2><h2 id="s-check">Check your knowledge</h2>`;

test('lists the numbered sections only, in order, linked, without their numbers', () => {
  const html = renderRoadmap(page, 'demo');
  const links = [...html.matchAll(/<li><a href="(#[^"]+)">([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(links, [['#s-1-a', 'Adding fractions'], ['#s-2-b', 'Multiplying fractions']]);
});

test('repeats an aim where a section has one, and adds none where it has not', () => {
  const html = renderRoadmap(page, 'demo');
  assert.equal([...html.matchAll(/class="roadmap-aim"/g)].length, 1);
  assert.match(html, /Adding fractions<\/a><span class="roadmap-aim">Same-sized parts first\.<\/span>/);
});

test('leaves a page without {roadmap} alone, and refuses one with too few sections', () => {
  assert.equal(renderRoadmap('<h2 id="x">1. A</h2>', 'demo'), '<h2 id="x">1. A</h2>');
  assert.throws(() => renderRoadmap('{roadmap}<h2 id="x">1. A</h2>', 'demo'), /at least two numbered sections/);
});

test('lists the practice and review sections after the lessons on one line, but not the warm-up or the check sets', () => {
  const html = renderRoadmap(`${page}<h2 id="s-exam">Exam style</h2>`, 'demo');
  assert.match(html, /<p class="roadmap-also"><b>Also on this page:<\/b> <a href="#s-exam">Exam style<\/a><\/p>/);
});

test('takes an aim from the page facts (by lesson number) where the page has none, and the page\'s own aim wins', () => {
  const html = renderRoadmap(page, 'demo', { 1: 'From the page.', 2: 'From the facts.' });
  assert.match(html, /Adding fractions<\/a><span class="roadmap-aim">Same-sized parts first\.<\/span>/);
  assert.match(html, /Multiplying fractions<\/a><span class="roadmap-aim">From the facts\.<\/span>/);
});

test('the heading can be changed (KS2: "Your mission plan"), and defaults to "The plan for this page"', () => {
  assert.match(renderRoadmap(page, 'demo'), /<h2 id="roadmap-title">The plan for this page<\/h2>/);
  assert.match(renderRoadmap(page, 'demo', {}, { title: 'Your mission plan' }), /<h2 id="roadmap-title">Your mission plan<\/h2>/);
});

test('KS3\'s "Check: ..." sets stay off the Also line, like "Check your knowledge"', () => {
  const html = renderRoadmap(`${page}<h2 id="s-check-adding">Check: adding fractions</h2><h2 id="s-flip">Flip it</h2>`, 'demo');
  assert.match(html, /<p class="roadmap-also"><b>Also on this page:<\/b> <a href="#s-flip">Flip it<\/a><\/p>/);
});
