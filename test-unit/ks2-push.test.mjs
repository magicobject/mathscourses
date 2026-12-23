// "Push it!" (decision, 23 Dec 2026): a mission's optional stretch section. Runs on the built pages: npm test builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const MISSIONS = new URL('../src/book/ks2/missions/', import.meta.url);
const live = readdirSync(MISSIONS).filter((id) => existsSync(new URL(`${id}/page.html`, MISSIONS)));
const source = (id) => readFileSync(new URL(`${id}/page.html`, MISSIONS), 'utf8');
const pushed = live.filter((id) => />Push it!<\/h2>/.test(source(id)));

test('some KS2 missions have a "Push it!" section', () => {
  assert.ok(pushed.length > 0);
});

for (const id of pushed) {
  test(`${id}: "Push it!" is marked as optional, follows the Challenge and has questions with clues and solutions`, () => {
    const html = readFileSync(new URL(`../public/courses/ks2/${id}.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<section class="ckw ks2-push" data-push>/g) ?? []).length, 1);
    assert.ok(html.indexOf('data-push') > html.indexOf('data-challenge'), 'after the Challenge');
    const section = html.split('<section class="ckw ks2-push" data-push>')[1].split('</section>')[0];
    assert.match(section, /<span class="ks2-challenge-badge">[\s\S]*?Extra<\/span> [^<]*win your sticker without them\./);
    const questions = section.split('<div class="q"').slice(1);
    assert.ok(questions.length >= 1 && questions.length <= 3, 'one to three questions');
    for (const question of questions) {
      assert.match(question, /<ol class="ladder">/);
      assert.match(question, /<div class="solution">/);
    }
  });
}

test('the mark is the build\'s job: no mission source writes it by hand', () => {
  for (const id of live) assert.doesNotMatch(source(id), /ks2-push|data-push/, id);
});
