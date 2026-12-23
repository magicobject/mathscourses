// The Beyond A-level sample practice papers (src/book/beyond/papers.mjs; docs/beyond-papers-authoring.md): the registry,
// the rules each kind of paper keeps, the links back into the course, the notice on exam-conditions papers, and (after a
// build) the built pages and answer keys. Each paper's maths is recomputed in its own test, test-unit/beyond-paper-<id>.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAPERS, PAPER_KINDS, PAPER_STYLES } from '../src/book/beyond/papers.mjs';
import { renderFinishFirst } from '../src/book/beyond/route.mjs';
import { TOPICS, PARTS } from '../src/book/beyond/topics.mjs';
import { addHeadingIds } from '../scripts/book-lib.mjs';
import {
  validatePapers, paperFaults, questionsOfPaper, questionGroupsOfPaper, labelParts, sectionsOf, resolveSee, letterOptions, renderNotice, renderPaperPage, renderPapersList, MC_OPTIONS,
} from '../scripts/beyond-papers.mjs';
import { bestQuestionsScore, cleanAttempt } from '../public/js/beyond-paper.mjs';
import { ROOT, paperSource } from './support/beyond-papers.mjs';
import { servedPath } from '../scripts/served-path.mjs';

const TOPIC_SOURCE = join(ROOT, 'src', 'pages', 'courses', 'beyond');
const PAPER_SOURCE = join(TOPIC_SOURCE, 'papers');
const BUILT = join(ROOT, 'public', 'courses', 'beyond');
const isBuilt = PAPERS.every((p) => existsSync(join(BUILT, 'papers', `${p.id}.html`)));
const hasTopicPage = (id) => existsSync(join(TOPIC_SOURCE, `${id}.html`));
const titleOf = (id) => TOPICS.find((t) => t.id === id)?.title;
const NAMED = /\b(STEP|TMUA|MAT|Oxford|Cambridge|Imperial|Warwick|Durham|LSE)\b/;
const context = { topics: TOPICS, parts: PARTS, kinds: PAPER_KINDS, styles: PAPER_STYLES, hasTopicPage };

// The links back into the course, resolved against the topic pages' sources (the heading ids come from the same
// function the build uses). After a build they are checked against the built pages as well, below.
const sourcePages = {
  titleOf: (id) => (hasTopicPage(id) ? titleOf(id) : undefined),
  sectionsOfTopic: (id) => (hasTopicPage(id) ? sectionsOf(addHeadingIds(readFileSync(join(TOPIC_SOURCE, `${id}.html`), 'utf8'))) : undefined),
};

// ---------- the registry ----------

test('the registry passes every check, and its ids, kinds and styles are the ones the engine knows', () => {
  validatePapers(PAPERS, context);
  assert.deepEqual(Object.keys(PAPER_KINDS), ['guided', 'open']);
  assert.deepEqual(Object.keys(PAPER_STYLES), ['mc', 'long']);
  assert.equal(new Set(PAPERS.map((p) => p.id)).size, PAPERS.length);
  for (const paper of PAPERS) {
    assert.doesNotMatch(`${paper.title} ${paper.summary}`, NAMED, `${paper.id}: titles and summaries name no test or university`);
    assert.ok(!paper.id.startsWith('step-') && !paper.id.startsWith('tmua-'), `${paper.id}: no test name in the address`);
  }
});

test('the registry check refuses what it should', () => {
  const good = PAPERS[0];
  const refuses = (change, message) => assert.throws(() => validatePapers([{ ...good, ...change }], context), message);
  refuses({ id: 'Bad Id' }, /lower-case/);
  refuses({ id: 'habit-draw' }, /also a topic id/);
  refuses({ title: 'A TMUA paper' }, /name no test/);
  refuses({ kind: 'hinted' }, /kind must be/);
  refuses({ style: 'essay' }, /style must be/);
  refuses({ minutes: 0 }, /minutes/);
  refuses({ parts: [9] }, /not a part/);
  refuses({ needs: ['no-such-topic'] }, /unknown topic/);
  refuses({ placeholder: false }, /placeholder/);
  refuses({ colour: 'red' }, /unknown field/);
  assert.throws(() => validatePapers([good, good], context), /listed twice/);
});

test('every paper has exactly one source file, every source file has a paper, and every paper has its own maths test', () => {
  const files = readdirSync(PAPER_SOURCE).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')).sort();
  assert.deepEqual(files, PAPERS.map((p) => p.id).sort());
  for (const paper of PAPERS) {
    assert.ok(existsSync(join(ROOT, 'test-unit', `beyond-paper-${paper.id}.test.mjs`)), `${paper.id} needs test-unit/beyond-paper-${paper.id}.test.mjs, which recomputes every option`);
  }
});

test('the two short proof papers are marked as placeholders, one of each kind, until the full papers replace them', () => {
  for (const paper of PAPERS.filter((p) => p.placeholder)) assert.ok(paper.questions <= 5, `${paper.id} is a short sample`);
  const placeholders = PAPERS.filter((p) => p.placeholder);
  assert.ok(placeholders.length <= 2);
});

// ---------- the rules for each kind of paper ----------

for (const paper of PAPERS) {
  test(`${paper.id} (${paper.kind}, ${paper.style}): keeps every rule of its kind and style`, () => {
    assert.deepEqual(paperFaults(paperSource(paper.id), paper), []);
  });
}

test('guided papers: a ladder on every question with a link back into the course (the ladder rule holds)', () => {
  for (const paper of PAPERS.filter((p) => p.kind === 'guided')) {
    for (const [i, q] of questionsOfPaper(paperSource(paper.id)).entries()) {
      assert.ok(q.ladder, `${paper.id} question ${i + 1} has a ladder`);
      assert.ok((q.ladder.match(/<li>/g) ?? []).length >= 2, `${paper.id} question ${i + 1} has at least two clues`);
      assert.match(q.ladder, /\{see:[^{}]+\}/, `${paper.id} question ${i + 1}: a clue links back`);
    }
  }
});

test('exam-conditions papers: the formal exemption from the ladder rule is keyed on kind "open" alone', () => {
  assert.equal(PAPER_KINDS.open.ladder, 'forbidden');
  assert.equal(PAPER_KINDS.guided.ladder, 'required');
  // The same page as a guided paper fails for want of clues, and a guided page entered as open fails for having them.
  for (const paper of PAPERS) {
    const other = { ...paper, kind: paper.kind === 'open' ? 'guided' : 'open' };
    assert.notDeepEqual(paperFaults(paperSource(paper.id), other), [], `${paper.id} would break the rules of the other kind`);
  }
});

test('the rule check finds the faults it should', () => {
  const option = (correct, n) => `<li${correct ? ' data-correct' : ` data-why="slip ${n}"`}>${n}</li>`;
  const mc = (count, { ladder = true, answer = 'A' } = {}) => `<div class="q" data-type="mc">
  <p class="qtext">Pick one.</p>
  <ul class="options">${Array.from({ length: count }, (_, i) => option(i === 0, i + 1)).join('')}</ul>
  ${ladder ? '<ol class="ladder"><li>Clue {see:habit-draw#1}</li><li>Clue two</li></ol>' : ''}
  <div class="solution"><p><b>Habit:</b> draw it ({see:habit-draw}).</p><p><b>Answer:</b> ${answer}.</p></div>
</div>`;
  const guided = { id: 'x', kind: 'guided', style: 'mc', questions: 1 };
  const open = { ...guided, kind: 'open' };
  assert.deepEqual(paperFaults(mc(5), guided), []);
  assert.deepEqual(paperFaults(mc(8, { ladder: false }), open), []);
  assert.match(paperFaults(mc(MC_OPTIONS.least - 1), guided).join(), /has 4 options/);
  assert.match(paperFaults(mc(MC_OPTIONS.most + 1), guided).join(), /has 9 options/);
  assert.match(paperFaults(mc(5, { ladder: false }), guided).join(), /needs a "Help, I'm stuck!" ladder/);
  assert.match(paperFaults(mc(5), open).join(), /exam-conditions paper has no clues/);
  assert.match(paperFaults(mc(5, { answer: 'B' }), guided).join(), /must say "<b>Answer:<\/b> A"/);
  assert.match(paperFaults(mc(5).replace('<b>Habit:</b>', ''), guided).join(), /name the habit/);
  assert.match(paperFaults(mc(5).replace('{see:habit-draw})', ')'), guided).join(), /solution must link back/);
  assert.match(paperFaults(mc(5).replace(' data-why="slip 2"', ''), guided).join(), /data-why/);
  assert.match(paperFaults(mc(5), { ...guided, questions: 2 }).join(), /registry says 2/);
  assert.match(paperFaults(`<h2>Part A</h2>${mc(5)}`, guided).join(), /h1 or h2/);
  assert.match(paperFaults(mc(5).replace('Pick one.', 'Pick one <a href="https://example.org">here</a>.'), guided).join(), /outside the site/);
  const long = `<div class="q" data-type="show" data-marks="2"><p class="qtext">Show it.</p><ol class="ladder"><li>{see:habit-draw}</li></ol>
  <div class="solution"><p><b>Habit:</b> {see:habit-draw}</p><ul class="markscheme"><li>M1 method</li><li>A1 answer</li></ul></div>
</div>`;
  assert.deepEqual(paperFaults(long, { ...guided, style: 'long' }), []);
  assert.match(paperFaults(long.replace('data-marks="2"', 'data-marks="3"'), { ...guided, style: 'long' }).join(), /worth 3 marks but its mark scheme has 2/);
  assert.match(paperFaults(mc(5), { ...guided, style: 'long' }).join(), /must be a written answer/);
});

test('a long paper to choose from ("choose"): the registry check, the question headings and their mark totals, the facts line and the hub line', () => {
  const good = { ...PAPERS[0], style: 'long', questions: 4, choose: { answer: 1, from: 2 } };
  validatePapers([good], context);
  const refuses = (change, message) => assert.throws(() => validatePapers([{ ...good, ...change }], context), message);
  refuses({ style: 'mc' }, /long-question paper only/);
  refuses({ choose: { answer: 3, from: 2 } }, /choose is \{ answer, from \}/);
  refuses({ choose: { answer: 1, from: 5 } }, /choose is \{ answer, from \}/);
  refuses({ choose: { answer: 1 } }, /choose is \{ answer, from \}/);
  refuses({ choose: { answer: 1, from: 2, best: 1 } }, /choose is \{ answer, from \}/);
  const part = (marks) => `<div class="q" data-type="show" data-marks="${marks}"><p class="qtext">Show it.</p><ol class="ladder"><li>{see:habit-draw}</li><li>Two</li></ol>
  <div class="solution"><p><b>Habit:</b> {see:habit-draw}</p><ul class="markscheme">${'<li>M1 m</li>'.repeat(marks)}</ul></div>
</div>`;
  const source = `<h3>Question 1 (5 marks)</h3>\n<p class="intro">Stem.</p>\n${part(2)}${part(3)}<h3>Question 2 (4 marks)</h3>\n${part(1)}${part(3)}`;
  const paper = { id: 'x', kind: 'guided', style: 'long', questions: 4, choose: { answer: 1, from: 2 } };
  assert.deepEqual(questionGroupsOfPaper(source).map((g) => [g.stated, g.marks, g.parts]), [[5, 5, 2], [4, 4, 2]]);
  assert.match(paperFaults(source, paper).join(), /part 1 must start its text with its label/);
  assert.match(paperFaults(source.replace('(4 marks)', '(6 marks)'), paper).join(), /must say "\(4 marks\)"/);
  assert.match(paperFaults(source, { ...paper, choose: { answer: 1, from: 3 } }).join(), /has 2 question headings/);
  assert.match(paperFaults(`${part(1)}${source}`, { ...paper, questions: 5 }).join(), /a part before the first question heading/);
  const labelled = source.replace(/<p class="qtext">Show it\./g, (() => { let n = 0; return () => `<p class="qtext"><b>(${['i', 'ii', 'i', 'ii'][n++]})</b> Show it.`; })());
  assert.deepEqual(paperFaults(labelled, paper), []);
  assert.deepEqual([...labelParts(labelled).matchAll(/data-question="(\d)" data-part="([^"]+)"/g)].map((m) => [m[1], m[2]]), [['1', '1(i)'], ['1', '1(ii)'], ['2', '2(i)'], ['2', '2(ii)']]);
  const html = renderPaperPage({ ...good, kind: 'guided' }, source, { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
  assert.match(html, /paper-facts">With clues &middot; 2 questions in 4 parts &middot; answer any 1 &middot; long questions/);
  assert.match(html, /There are 2 questions\. Answer any 1 of them\./);
  assert.match(html, /I have written my answer/, 'a guided long paper says how its written answers are marked');
  assert.doesNotMatch(html, /You are told at once whether an answer is right/, 'written answers are not marked at once');
  assert.match(renderPapersList([good], { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf }), /2 questions in 4 parts, answer any 1, long questions/);
});

test('"What to do next" is placed after "Check my paper" on an exam-conditions paper, and stays after the last question on a guided one', () => {
  for (const paper of PAPERS) {
    const html = renderPaperPage(paper, paperSource(paper.id), { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
    assert.equal(html.split('paper-next').length, 2, `${paper.id} has the box once`);
    const next = html.indexOf('paper-next');
    assert.ok(next > html.lastIndexOf('class="q"'));
    if (paper.kind === 'open') assert.ok(next > html.indexOf('data-paper-check'), paper.id);
  }
});

test('a long paper of whole questions to choose from: no part labels or question headings needed, and no talk of parts', () => {
  const paper = PAPERS.find((p) => p.id === 'open-long-paper');
  assert.deepEqual(paper.choose, { answer: 4, from: 6 });
  const html = renderPaperPage(paper, '', { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
  assert.match(html, /paper-facts">In exam conditions &middot; 6 questions &middot; answer any 4 &middot; long questions/);
  assert.match(html, /There are 6 questions\. Answer any 4 of them\.</);
  assert.match(renderPapersList([paper], { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf }), /6 questions, answer any 4, long questions/);
});

test('an exam-conditions paper says, without JavaScript, why its answers show; a guided paper does not need to', () => {
  const page = (kind) => renderPaperPage(PAPERS.find((p) => p.kind === kind), '', { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
  assert.match(page('open'), /<noscript>.*needs JavaScript to hide.*<\/noscript>/);
  assert.doesNotMatch(page('guided'), /noscript/);
});

test('the best questions count, whole questions at a time, and the others with marks are extra practice', () => {
  const parts = (...marks) => marks.map(([question, earned, available]) => ({ question, earned, available }));
  assert.deepEqual(bestQuestionsScore(parts(['1', 20, 20], ['2', 0, 20], ['3', 0, 20]), 2), { earned: 20, available: 40, extra: [] });
  // Question 1 is in two parts: they count together. Question 3 is the weakest, so it is left out.
  assert.deepEqual(bestQuestionsScore(parts(['1', 3, 5], ['1', 4, 15], ['2', 9, 20], ['3', 6, 20]), 2), { earned: 16, available: 40, extra: [{ question: '3', earned: 6 }] });
});

test('a saved attempt keeps only the written answers this paper has', () => {
  const paper = { optionCounts: { a: 5 }, markCounts: { b: 20 }, totalSeconds: 60 };
  assert.deepEqual(cleanAttempt({ picks: { a: 'B' }, written: ['b', 'b', 'a', 'z', 3] }, paper).written, ['b']);
  assert.deepEqual(cleanAttempt({ picks: { a: 'B' } }, paper).written, [], 'an attempt saved before this field existed');
});

test('the exam-conditions script finds a question by its item, never by its number, since a part is numbered "2(i)"', () => {
  const script = readFileSync(join(ROOT, 'public', 'js', 'beyond-paper.mjs'), 'utf8');
  assert.doesNotMatch(script, /items\[[^\]]*-\s*1\]/, 'no items[number - 1]');
  assert.match(script, /number: q\.dataset\.part \?\? index \+ 1/);
});

// ---------- links back into the course ----------

test('every {see:} link in every paper resolves to a live topic page and, where it names one, an existing section', () => {
  let links = 0;
  for (const paper of PAPERS) {
    for (const [, body] of paperSource(paper.id).matchAll(/\{see:([^{}]+)\}/g)) {
      const link = resolveSee(body, sourcePages);
      assert.ok(hasTopicPage(link.topic), `${paper.id}: {see:${body}} is a live page`);
      if (link.id) assert.ok(sourcePages.sectionsOfTopic(link.topic).some((s) => s.id === link.id), `${paper.id}: {see:${body}} has its section`);
      links += 1;
    }
  }
  assert.ok(links >= PAPERS.length * 3, 'the papers link back into the course');
});

test('a {see:} link that names a missing page or section fails', () => {
  assert.throws(() => resolveSee('no-such-topic#1', sourcePages), /not a live topic/);
  assert.throws(() => resolveSee('habit-draw#99', sourcePages), /no lesson section numbered 99/);
  assert.throws(() => resolveSee('habit-draw#s-no-such-heading', sourcePages), /no heading/);
  assert.throws(() => resolveSee('habit draw', sourcePages), /write \{see:topic-id\}/);
  const section = resolveSee('habit-draw#1', sourcePages);
  assert.match(section.href, /^\.\.\/habit-draw\.html#s-1-/);
  assert.match(section.text, /^Draw it: 1\. /);
  assert.equal(resolveSee('habit-draw|the drawing page', sourcePages).text, 'the drawing page');
});

// ---------- what the page says ----------

test('the options are lettered A to H in the written order, and the order is fixed', () => {
  const lettered = letterOptions('<div class="q" data-type="mc"><p class="qtext">Q</p><ul class="options"><li data-why="w">1</li><li data-correct>2</li></ul></div>');
  assert.match(lettered, /data-type="mc" data-fixed-order/);
  assert.match(lettered, /<li data-why="w"><span class="opt-letter">A<\/span> 1<\/li><li data-correct><span class="opt-letter">B<\/span> 2<\/li>/);
});

test('an exam-conditions paper says plainly that its questions are made-up samples and names the real papers, which a guided paper also names', () => {
  for (const style of Object.keys(PAPER_STYLES)) {
    const open = renderNotice({ kind: 'open', style }, PAPER_STYLES);
    assert.match(open, /These are made-up sample questions\./);
    assert.match(open, /add to the real thing, not to replace it/);
    assert.match(open, /past papers/);
    assert.doesNotMatch(open, /<a\b/, 'the real papers are named, never linked');
    assert.match(renderNotice({ kind: 'guided', style }, PAPER_STYLES), /made-up sample questions/);
  }
  assert.match(PAPER_STYLES.mc.imitates, /like the TMUA/);
  assert.match(PAPER_STYLES.long.imitates, /like STEP/);
});

test('the page puts the notice near the top, names the test only in the body, and adds the timer and check box to an open paper only', () => {
  for (const paper of PAPERS) {
    const html = renderPaperPage(paper, letterOptions(paperSource(paper.id)), { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
    const notice = html.indexOf('paper-notice');
    assert.ok(notice > 0 && notice < html.indexOf('<h2'), `${paper.id}: the notice comes before the first section heading`);
    const headings = [...html.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/g)].map((m) => m[1]).join(' ');
    assert.doesNotMatch(headings, NAMED, `${paper.id}: no heading names a test or a university`);
    assert.equal(html.includes('data-paper-timer'), paper.kind === 'open');
    assert.equal(html.includes('data-paper-check'), paper.kind === 'open');
    assert.match(html, new RegExp(`data-paper-kind="${paper.kind}"`));
  }
});

test('the hub list names each paper once, with its kind, length and the pages to finish first', () => {
  const list = renderPapersList(PAPERS, { kinds: PAPER_KINDS, styles: PAPER_STYLES, titleOf });
  for (const paper of PAPERS) {
    assert.equal(list.split(`href="papers/${paper.id}.html"`).length, 2, `${paper.id} is listed once`);
    assert.ok(list.includes(renderFinishFirst(paper.needs.map((id) => ({ title: titleOf(id), href: `${id}.html` })))), `${paper.id}: the topics to finish first, folded as on the route page`);
    for (const need of paper.needs) assert.ok(list.includes(`href="${need}.html"`));
  }
  assert.match(readFileSync(join(TOPIC_SOURCE, 'index.html'), 'utf8'), /<section id="practice-papers">[\s\S]*\{practice-papers\}/, 'the hub keeps its insertion point');
});

test('the boundary rule and the no-external-links rule cover the papers (they are scanned by the sitewide tests too)', () => {
  const scan = readFileSync(join(ROOT, 'test-unit', 'no-personal-references.test.mjs'), 'utf8');
  assert.match(scan, /'src'/);
  assert.match(scan, /'public'/);
  for (const paper of PAPERS) {
    const source = paperSource(paper.id);
    assert.doesNotMatch(source, /\shref="(?:[a-z]+:|\/\/)/i, `${paper.id}: no link leaves the site`);
    assert.doesNotMatch(source, /\b(?:I|my|me)\b(?![^<]*>)/, `${paper.id}: no author voice ("I", "my")`);
  }
});

// ---------- the built pages (after npm run build) ----------

const skipUnlessBuilt = { skip: !isBuilt && 'run npm run build first' };

test('built papers: every link in the content stays in the site, and every link back into the course reaches its page and section', skipUnlessBuilt, () => {
  for (const paper of PAPERS) {
    const html = readFileSync(join(BUILT, 'papers', `${paper.id}.html`), 'utf8');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    for (const [, href] of main.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
      assert.doesNotMatch(href, /^(?:[a-z]+:|\/\/)/i, `${paper.id}: ${href} leaves the site`);
      const found = /^\.\.\/([a-z0-9-]+)\.html(?:#([a-z0-9-]+))?$/.exec(href);
      if (!found) continue;
      const target = join(BUILT, `${found[1]}.html`);
      assert.ok(existsSync(target), `${paper.id}: ${href} is a built page`);
      if (found[2]) assert.match(readFileSync(target, 'utf8'), new RegExp(` id="${found[2]}"`), `${paper.id}: ${href} has its section`);
    }
    assert.match(main, /class="see-course"/);
    assert.doesNotMatch(main, /\{(?:see|m|md|term|frac):/, `${paper.id}: no shorthand left`);
  }
});

test('built papers: indexed, with the notice near the top of every page and the timer on open papers only', skipUnlessBuilt, () => {
  const sitemap = readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf8');
  for (const paper of PAPERS) {
    const html = readFileSync(join(BUILT, 'papers', `${paper.id}.html`), 'utf8');
    assert.doesNotMatch(html, /<meta name="robots"/, `${paper.id} is indexable`);
    assert.ok(sitemap.includes(`<loc>https://mathscourses.uk/courses/beyond/papers/${paper.id}</loc>`), `${paper.id} is in the sitemap`);
    assert.doesNotMatch(html.match(/<title>([^<]*)<\/title>/)[1], NAMED);
    assert.match(html, /These are made-up sample questions/);
    assert.equal(html.includes('js/built/beyond-paper.mjs'), paper.kind === 'open', `${paper.id}: the exam-conditions script loads on open papers only`);
    if (paper.kind === 'open') assert.doesNotMatch(html, /class="ladder"/);
  }
  assert.doesNotMatch(sitemap, /courses\/beyond\/key\//, 'no answer key is in the sitemap');
});

test('built answer keys: one per paper, noindex, with every answer given as its letter and value', skipUnlessBuilt, () => {
  for (const paper of PAPERS) {
    const html = readFileSync(join(BUILT, 'key', 'papers', `${paper.id}.html`), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    const answers = [...html.matchAll(/<tr id="q\d+">[\s\S]*?<td><b>([^<]*)<\/b>/g)].map((m) => m[1]);
    assert.equal(answers.length, paper.questions);
    if (paper.style === 'mc') {
      const letters = questionsOfPaper(paperSource(paper.id)).map((q) => 'ABCDEFGH'[q.options.findIndex((o) => o.correct)]);
      assert.deepEqual(answers.map((a) => a.slice(0, 1)), letters);
      for (const answer of answers) assert.match(answer, /^[A-H]: \S/);
    }
  }
});

test('built search index: every paper can be found', skipUnlessBuilt, () => {
  const index = JSON.parse(readFileSync(join(BUILT, 'search-index.json'), 'utf8'));
  for (const paper of PAPERS) assert.ok(index.some((entry) => entry.u === `papers/${paper.id}.html` && /practice paper/.test(entry.a ?? '')), `${paper.id} is in the search index`);
});
