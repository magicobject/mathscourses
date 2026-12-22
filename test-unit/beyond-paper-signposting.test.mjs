// The way in to the Beyond A-level practice papers, and the way on from them: who each paper suits, the line on each
// route, the mark codes on the long papers and the "What to do next" box at the end of every paper.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAPERS, PAPER_KINDS } from '../src/book/beyond/papers.mjs';
import { audienceOfPaper, groupPapersByAudience, paperLength, renderPracticePapers, routeTokens } from '../src/book/beyond/route.mjs';

const readSource = (path) => readFileSync(new URL(`../src/pages/courses/beyond/${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const paperSource = (id) => readSource(`papers/${id}.html`);
const paperById = (id) => PAPERS.find((paper) => paper.id === id);

test('every paper is in one audience group, and the guided paper comes before its exam-conditions partner', () => {
  const groups = groupPapersByAudience(PAPERS);
  assert.deepEqual(groups.map((group) => group.name), ['For all learners', 'For the multiple-choice route', 'For the long-question route']);
  assert.equal(groups.flatMap((group) => group.papers).length, PAPERS.length);
  for (const { name, papers } of groups) assert.deepEqual(papers.map((paper) => paper.kind), ['guided', 'open'], name);
});

test('the length of a paper counts its questions, not its parts, when the student chooses', () => {
  assert.equal(paperLength(paperById('guided-long-paper')), '4 questions in 16 parts, answer any 3');
  assert.equal(paperLength({ questions: 6, choose: { answer: 4, from: 6 } }), '6 questions, answer any 4');
  assert.equal(paperLength({ questions: 20 }), '20 questions');
  assert.doesNotMatch(renderPracticePapers(), /: 16 questions/);
});

test('each route says near its start which papers to take, in order, and links to the list', () => {
  const tokens = routeTokens();
  const routePage = readSource('how-to-use.html');
  for (const routeId of ['tmua', 'step', 'both']) assert.match(routePage, new RegExp(`<h3 id="route-${routeId}">[^\\n]+\\n    \\{route-papers-line-${routeId}\\}`));
  const mc = tokens['route-papers-line-tmua']();
  assert.match(mc, /After Part 3, take <a href="papers\/guided-reasoning-paper\.html">[^<]+<\/a>, then <a href="papers\/open-reasoning-paper\.html">/);
  assert.doesNotMatch(mc, /long-paper/);
  assert.match(tokens['route-papers-line-step'](), /After Part 4, take <a href="papers\/guided-long-paper\.html">[^<]+<\/a>, then <a href="papers\/open-long-paper\.html">/);
  assert.match(tokens['route-papers-line-both'](), /After Part 3[^]+After Part 4/);
  assert.match(mc, /href="#practice-papers"/);
  assert.match(readSource('index.html'), /id="start-here"[^]*?<div class="key">\s*<p>[^<]*<a href="#practice-papers">/);
});

test('each long paper explains the mark codes above its first mark scheme, with a link to the page that defines them', () => {
  for (const paper of PAPERS.filter((p) => p.style === 'long')) {
    const beforeFirstScheme = paperSource(paper.id).split('<ul class="markscheme">')[0];
    assert.match(beforeFirstScheme, /<b>The mark codes:<\/b> M is a mark for a correct method, and A is a mark for an accurate value[^\n]*\{see:step-writing-answers#1\}/, paper.id);
  }
});

test('every paper ends with what to do next: the pages to read again, its partner paper by its real title, and a real past paper', () => {
  for (const paper of PAPERS) {
    const next = paperSource(paper.id).split('<div class="key paper-next">')[1];
    assert.ok(next, `${paper.id} has the box`);
    assert.doesNotMatch(next, /class="q"/, `${paper.id}: the box comes after the last question`);
    assert.equal((next.match(/<li>/g) ?? []).length, 3);
    const links = [...next.matchAll(/<a href="([^"]+)\.html">([^<]+)<\/a>/g)];
    assert.equal(links.length, 1, `${paper.id}: only the partner paper is linked`);
    const partner = paperById(links[0][1]);
    assert.equal(links[0][2], partner.title);
    assert.notEqual(partner.kind, paper.kind);
    assert.equal(partner.style, paper.style);
    assert.equal(audienceOfPaper(partner), audienceOfPaper(paper));
    assert.match(next, /real past paper under timed conditions/);
  }
});

test('the words by a paper say it is a sample, and a guided multiple-choice paper says it has no timer', () => {
  for (const kind of Object.values(PAPER_KINDS)) assert.match(kind.name, /sample/i);
  for (const paper of PAPERS.filter((p) => p.kind === 'guided' && p.style === 'mc')) assert.match(paper.summary, /No timer: take as long as you need\./);
  assert.match(paperSource('open-long-paper'), /A real STEP paper has more questions than you answer, so choosing is part of the skill\./);
});

test('the papers write the power of a sine or cosine one way: brackets only round a sum or difference', () => {
  for (const paper of PAPERS) assert.doesNotMatch(paperSource(paper.id), /(?:sin|cos|tan|sec)\^\d\([a-z]+\)/, paper.id);
});
