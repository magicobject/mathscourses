// Every KS2 mission's Challenge section is marked by the build (scripts/build-ks2.mjs, markChallengeSection) so a child can
// see these questions are genuinely hard and extra. Runs on the built pages: npm test builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const MISSIONS = new URL('../src/book/ks2/missions/', import.meta.url);
const live = readdirSync(MISSIONS).filter((id) => existsSync(new URL(`${id}/page.html`, MISSIONS)));
const built = (id) => readFileSync(new URL(`../public/courses/ks2/${id}.html`, import.meta.url), 'utf8');
const NOTE = 'These are genuinely tricky. Take your time: it is fine to need the clues. They are extra, so you can win your sticker without them.';

test('there are live KS2 missions to check', () => {
  assert.ok(live.length > 100, `only ${live.length} live missions found`);
});

for (const id of live) {
  test(`${id}: the Challenge section is marked, with its badge and note under the heading, and is the last check set`, () => {
    const html = built(id);
    const marked = [...html.matchAll(/<section class="ckw ks2-challenge" data-challenge>\s*<div class="wrap narrow">\s*<h2[^>]*>([^<]*)<\/h2>\s*<p class="ks2-challenge-note">([\s\S]*?)<\/p>/g)];
    assert.equal(marked.length, 1, 'expected exactly one marked Challenge section');
    const [, heading, note] = marked[0];
    assert.equal(heading.trim(), 'Challenge', 'the heading stays "Challenge" (the roadmap and the sticker count find it by that)');
    assert.match(note, /^<span class="ks2-challenge-badge"><svg class="ks2-challenge-icon"[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg>Extra hard<\/span> /);
    assert.ok(note.endsWith(NOTE), 'the note says the questions are tricky, the clues are fine and the sticker does not need them');
    const sections = [...html.matchAll(/<section class="([^"]*)"/g)].map((m) => m[1]).filter((cls) => cls.split(' ').includes('ckw'));
    assert.equal(sections.filter((cls) => cls !== 'ckw ks2-push').at(-1), 'ckw ks2-challenge', 'the Challenge is the last check set on the page, apart from "Push it!"');
  });
}

test('the mark is the build\'s job: no mission source writes it by hand', () => {
  for (const id of live) {
    const source = readFileSync(new URL(`${id}/page.html`, MISSIONS), 'utf8');
    assert.doesNotMatch(source, /ks2-challenge|data-challenge/, id);
  }
});
