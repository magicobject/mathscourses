// The picture inside a KS1 reason ("Here is why."; docs/ks1-recommendations.md R4) shows the sum the reason talks through.
// Each picture is drawn from the numbers in its token, so what can go wrong is a token that belongs to another sum. Here
// every number a token draws must be a number of its own question, answer or reason, and what it ends on is worked out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadMissions } from '../src/book/ks1/load.mjs';
import { expandFigures } from '../src/book/ks1/figures.mjs';

const live = (await loadMissions()).filter((mission) => mission.status === 'live');

/** The Year 1 number missions, where a reason that counts, takes away, splits or shares shows it. */
const WITH_PICTURES = ['y1-add-20', 'y1-add-sub-language', 'y1-add-sub-problems', 'y1-bonds-5', 'y1-bonds-10', 'y1-bonds-20', 'y1-compare',
  'y1-count-20', 'y1-count-100', 'y1-count-steps', 'y1-doubles-halves', 'y1-equal-groups', 'y1-fact-families', 'y1-halves',
  'y1-one-more-less', 'y1-quarters', 'y1-sub-20', 'y1-tens-ones'];

const TOKEN = /\{([a-z-]+):([^}]+)\}/g;

/** The numbers a picture shows that its words must also have: where it starts and ends, the whole and its parts, the groups. */
export function numbersDrawn(name, rest) {
  const numbers = (pattern) => { const found = pattern.exec(rest); return found && found.slice(1).map(Number); };
  if (name === 'line') {
    const [, start, jumps] = /start=(\d+):jumps=([+\-\d,]+)/.exec(rest);
    const steps = jumps.split(',').map(Number);
    const end = Number(start) + steps.reduce((sum, step) => sum + step, 0);
    // Counting in equal steps from 0 ("Count in 2s up to 14.") need not say the 0 it starts from.
    return start === '0' && steps.every((step) => step === steps[0]) ? [end] : [Number(start), end];
  }
  if (name === 'bar') return numbers(/^(\d+):(\d+),(\d+)$/);
  if (name === 'ten-frame' && rest.endsWith(':empty')) { const count = Number.parseInt(rest, 10); return [count, 10 - count, 10]; }
  if (name === 'tens-ones') { const both = numbers(/^(\d+):(\d+)$/); if (both) return [both[0] * 10 + both[1]]; }
  const away = numbers(/^[a-z]+:(\d+):away:(\d+)$/);
  if (away) return away[0] === away[1] ? [away[0]] : [...away, away[0] - away[1]];
  const split = numbers(/(\d+):split:(\d+)$/);
  if (split) return [...split, split[0] - split[1]];
  const groups = numbers(/^[a-z]+:(\d+):groups:(\d+)/);
  if (groups) return [groups[0], groups[0] / groups[1]];
  if (name === 'rods') return rest.split(',').map(Number);
  const plainCount = numbers(/^(?:[a-z]+:)?(\d+)$/);
  if (plainCount && (name === 'ten-frame' || name === 'objects')) return plainCount;
  return null; // shapes cut into parts, and the pictures of other missions
}

/** Which way a picture goes: 'back' (jumps back, or things crossed out), 'on' (jumps on, or a second part put with the first). */
export function wayOf(name, rest) {
  if (/:away:|jumps=-/.test(rest)) return 'back';
  return /:split:|jumps=\+/.test(rest) ? 'on' : '';
}
const SAYS_BACK = /take away|\bback\b|\bless\b|&minus;/i;
const SAYS_ON = /\badd\b|\bon\b|\bmore\b|\bcounts? \d|\bcount up\b|\bcounts? in\b|\bjumps?\b|\bgroups of\b|\bcomes\b/i;

/** The questions of a page as { words, tokens }: what is said in the question and reason, and the pictures of the reason. */
export function reasonsOf(html) {
  return html.split(/(?=<div class="(?:q|ks1-q)")/).slice(1).map((block) => {
    const solution = /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '';
    const answers = /data-answers="([^"]*)"/.exec(block)?.[1] ?? '';
    const choices = /<ul class="(?:ks1-examples|options)">[\s\S]*?<\/ul>/.exec(block)?.[0] ?? '';
    // What the question itself shows counts as said: its own pictures, and what its tool starts with (one move on is allowed below).
    const shownFirst = [...block.split('<div class="solution">')[0].matchAll(TOKEN)].flatMap(([, name, rest]) => numbersDrawn(name, rest) ?? []);
    const words = `${/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/.exec(block)[1]} ${answers} ${choices} ${solution}`.replace(TOKEN, ' ').replace(/<[^>]+>/g, ' ');
    const start = /data-manip="part-whole"[^>]*data-whole="(\d+)" data-start="(\d+)"/.exec(block)?.slice(1).map(Number);
    if (start) shownFirst.push(start[1], start[0] - start[1], start[1] + 1, start[0] - start[1] - 1);
    const reason = solution.replace(TOKEN, ' ').replace(/<[^>]+>/g, ' ');
    return { solution, words, reason, shownFirst, tokens: [...solution.matchAll(TOKEN)].map(([, name, rest]) => ({ name, rest })) };
  });
}

test('the numbers of a picture are read as it draws them', () => {
  assert.deepEqual(numbersDrawn('line', '5-15:start=9:jumps=+1,+5'), [9, 15]);
  assert.deepEqual(numbersDrawn('objects', 'bird:14:away:6'), [14, 6, 8]);
  assert.deepEqual(numbersDrawn('ten-frame', '8:empty'), [8, 2, 10]);
  assert.deepEqual(numbersDrawn('objects', 'star:14:groups:2:ring:2'), [14, 7]);
});

test('which way a picture goes is read from its token', () => {
  assert.deepEqual([wayOf('line', '0-10:start=8:jumps=-1,-1'), wayOf('objects', 'star:6:away:2'), wayOf('objects', 'star:15:split:7'), wayOf('bar', '7:5,2')], ['back', 'back', 'on', '']);
});

test('a frame can ring its empty squares, and says how many there are', () => {
  const svg = expandFigures('{ten-frame:8:empty}', 'm');
  assert.equal(svg.match(/ks1-tf-counter/g).length, 8);
  assert.equal(svg.match(/ks1-left-over/g).length, 2);
  assert.match(svg, /A ten frame with 8 counters\. 2 squares are empty, with a dashed ring in each\./);
  assert.match(expandFigures('{ten-frame:9:empty}', 'm'), /1 square is empty, with a dashed ring in it\./);
  assert.throws(() => expandFigures('{ten-frame:10:empty}', 'm'), /empty needs/);
});

for (const mission of live) {
  const reasons = reasonsOf(readFileSync(mission.pageFile, 'utf8'));
  if (WITH_PICTURES.includes(mission.id)) {
    test(`${mission.id}: most of its reasons show a picture`, () => {
      const shown = reasons.filter((reason) => reason.tokens.length > 0).length;
      assert.ok(shown * 3 >= reasons.length * 2, `${shown} of ${reasons.length}`);
    });
  }
  test(`${mission.id}: a picture in a reason comes first and is of that reason's own numbers`, () => {
    for (const { solution, words, reason, shownFirst, tokens } of reasons) {
      if (tokens.length === 0) continue;
      assert.match(solution, /^(\{[^}]+\})+<p>/, solution);
      assert.doesNotMatch(solution.slice(solution.indexOf('<p>')), /\{(?!frac:)/, 'no picture between the lines');
      const said = new Set([...(words.match(/\d+/g) ?? []).map(Number), ...shownFirst]);
      for (const { name, rest } of tokens) {
        for (const number of numbersDrawn(name, rest) ?? []) assert.ok(said.has(number), `{${name}:${rest}} shows ${number}, which "${words.replace(/\s+/g, ' ')}" does not say`);
        const way = wayOf(name, rest);
        if (way) assert.match(reason, way === 'back' ? SAYS_BACK : SAYS_ON, `{${name}:${rest}} goes ${way}`);
        const kind = name === 'objects' ? rest.split(':')[0] : 'counter';
        if (kind !== 'counter') assert.match(words, new RegExp(kind), `{${name}:${rest}} draws a thing its words do not name`);
      }
    }
  });
}
