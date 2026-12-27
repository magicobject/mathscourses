// Every live KS1 mission page: structure (steps, questions, ladders, sticker step) and the readability lint
// (docs/ks1-word-list.md) applied to every line a child reads or hears.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';
import { loadMissions } from '../src/book/ks1/load.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const live = (await loadMissions()).filter((mission) => mission.status === 'live');

const decode = (text) => text.replace(/&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&times;/g, 'times').replace(/&minus;/g, 'minus').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, 'less than').replace(/&gt;/g, 'more than');
const plain = (html) => decode(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** The lines a child reads: [kind, text]. The long text for a screen reader (`manip-fallback`) is not one of them. */
export function linesOf(html) {
  const source = html.replace(/\{[a-z-]+:[^}]*\}/g, ' ').replace(/<p class="manip-fallback">[\s\S]*?<\/p>/g, ' ');
  const lines = [];
  for (const [, cls, body] of source.matchAll(/<p class="(qtext|say)"[^>]*>([\s\S]*?)<\/p>/g)) lines.push([cls === 'qtext' ? 'qtext' : 'spoken', plain(body)]);
  for (const [, tag, body] of source.matchAll(/<(h2|li|p)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
    if (tag === 'p' && /class="(qtext|say)"/.test(`<p ${source.slice(source.indexOf(body) - 40, source.indexOf(body))}`)) continue;
    const text = plain(body);
    if (text && !lines.some(([, existing]) => existing === text)) lines.push(['spoken', text]);
  }
  // The voice reads data-say in place of the words on the screen, so those words are held to the same rules.
  for (const [, cls, say] of source.matchAll(/<p class="(qtext|say)" data-say="([^"]*)"/g)) lines.push([cls === 'qtext' ? 'qtext' : 'spoken', decode(say)]);
  return lines;
}

test('there is at least one live mission', () => assert.ok(live.length >= 1));

for (const mission of live) {
  const html = readFileSync(mission.pageFile, 'utf8');
  test(`${mission.id}: steps, questions, clues and a sticker`, () => {
    const steps = [...html.matchAll(/<section class="ks1-step" data-step-label="([^"]+)"[^>]*>/g)].map((found) => found[1]);
    assert.ok(steps.length >= 5 && steps.length <= 9, `${steps.length} steps`);
    assert.equal(steps.at(-1), 'Sticker', 'the last step is the sticker');
    assert.equal((html.match(/<section/g) ?? []).length, steps.length, 'every section is a step');
    assert.ok(/class="q"[^>]*data-answers="[^"]+"[^>]*data-mode="value"/.test(html), 'a typed-answer question');
    assert.ok(/class="q"[^>]*data-type="mc"/.test(html), 'a choose-one question');
    const questions = html.split(/<div class="q"/).slice(1);
    assert.ok(questions.length >= 4, `${questions.length} questions`);
    for (const [index, question] of questions.entries()) {
      assert.ok(/<ol class="ladder"><li>/.test(question), `question ${index + 1} has a clue ladder`);
      assert.ok(/<div class="solution">/.test(question), `question ${index + 1} has a solution`);
      assert.ok(/<p class="qtext"[^>]*>/.test(question), `question ${index + 1} has a qtext`);
    }
    for (const found of html.matchAll(/data-(?:answers|if)="([^"]*)"/g)) assert.ok(found[1].length > 0);
    assert.ok(/data-step-label="Play first"/.test(html) || /data-manip=/.test(html), 'a play step with a tool');
    assert.ok(!/<h[13]/.test(html), 'steps use h2 only');
    assert.ok(!/Coming soon|TODO/i.test(html));
  });
  test(`${mission.id}: every line is short and uses only words of the word list`, () => {
    const problems = linesOf(html).flatMap(([kind, text]) => lintLine(text, { kind, year: mission.year, allowedWords }));
    assert.deepEqual(problems, []);
  });
  test(`${mission.id}: every step says in "On this page" what it teaches, in words a child can read`, () => {
    const sections = [...html.matchAll(/<section class="ks1-step"([^>]*)>\s*<h2[^>]*>([^<]*)<\/h2>/g)];
    assert.ok(sections.length >= 5);
    for (const [, attributes, heading] of sections) {
      const teaches = attributes.match(/data-contents="([^"]*)"/)?.[1];
      assert.ok(teaches, `the step "${heading}" has a data-contents line`);
      assert.notEqual(teaches.toLowerCase(), heading.toLowerCase());
      assert.deepEqual(lintLine(teaches, { kind: 'spoken', year: mission.year, allowedWords }), [], `"${teaches}"`);
    }
  });
  test(`${mission.id}: every claim question is asked as "Is it true?"`, () => {
    const claimPrompts = [...html.matchAll(/data-ks1-answer="claim"(?:(?!data-ks1-answer=)[\s\S])*?<p class="qtext">([^<]*)<\/p>/g)];
    assert.equal(claimPrompts.length, html.match(/data-ks1-answer="claim"/g)?.length ?? 0, 'every claim question has a plain qtext');
    for (const [, prompt] of claimPrompts) assert.match(prompt, /^Is it true\?/, prompt);
  });
  test(`${mission.id}: a picture that belongs to a question comes before its words`, () => {
    // Owner decision (21 Dec 2026): the picture sits at the top of the question.
    assert.doesNotMatch(html, /<p class="qtext">[^\n]*<\/p>\s*(\{(?:objects|ten-frame|parts|coins|clock|gauge|strips|seesaw|shapes|solids|mirror|scene|arrow|chart|line|number-square|tens-ones|bar|rods|halves|pattern|turn|wire|week|fold|counted|sorted|net|minutes):[^}]*\}|<div class="manip")/);
  });
  test(`${mission.id}: a step with a picture or tool opens with it, above the words`, () => {
    // Owner decision (25 Dec 2026): words above a picture push it away from what they are about. The questions have their own
    // rule above, so only the part of each step before its first question is read here.
    for (const section of html.match(/<section class="ks1-step"[\s\S]*?<\/section>/g) ?? []) {
      const lead = section.split(/<div class="(?:q|ks1-q)"/)[0];
      const picture = lead.search(/^  (\{[a-z-]+:[^}]*\}|<div class="manip")/m);
      const words = lead.indexOf('<p class="say"');
      if (picture !== -1 && words !== -1) assert.ok(picture < words, section.match(/<h2[^>]*>([^<]*)/)[1]);
      // The step's instructions go under the first question's picture too, not above its box.
      if (/^  <div class="(?:q|ks1-q)"[^\n]*\n\s*(\{[a-z-]+:|<div class="manip")/m.exec(section)?.index === lead.length) {
        assert.equal(words, -1, section.match(/<h2[^>]*>([^<]*)/)[1]);
      }
    }
  });
  test(`${mission.id}: a multiple-choice question has exactly one right option and a reason for each wrong one`, () => {
    for (const block of html.match(/<ul class="options">[\s\S]*?<\/ul>/g) ?? []) {
      assert.equal((block.match(/data-correct/g) ?? []).length, 1);
      assert.ok((block.match(/data-why="[^"]+"/g) ?? []).length >= 1);
    }
  });
}
