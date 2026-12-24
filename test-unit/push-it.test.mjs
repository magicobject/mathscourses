// "Push it!" (decision, 23 Dec 2026): a topic's optional stretch section, in the courses that share markPushSection
// (scripts/book-build-lib.mjs). KS2 has its own test, ks2-push.test.mjs. Runs on the built pages: npm test builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// A source is a folder per topic with a page.html (KS3), or one file per topic (GCSE).
const COURSES = [
  { id: 'ks3', dir: new URL('../src/book/ks3/units/', import.meta.url), file: (name) => `${name}/page.html`, idOf: (entry) => entry },
  { id: 'a-level', dir: new URL('../src/pages/courses/a-level/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'gcse', dir: new URL('../src/pages/courses/gcse/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'a-level-statistics', dir: new URL('../src/pages/courses/a-level-statistics/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'further-statistics', dir: new URL('../src/pages/courses/further-statistics/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'beyond', dir: new URL('../src/pages/courses/beyond/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'further-pure', dir: new URL('../src/pages/courses/further-pure/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'a-level-mechanics', dir: new URL('../src/pages/courses/a-level-mechanics/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
  { id: 'further-mechanics', dir: new URL('../src/pages/courses/further-mechanics/', import.meta.url), file: (name) => `${name}.html`, idOf: (entry) => entry.replace(/[.]html$/, '') },
];

for (const course of COURSES) {
  const source = (id) => new URL(course.file(id), course.dir);
  const live = readdirSync(course.dir).map(course.idOf).filter((id) => existsSync(source(id)));
  const pushed = live.filter((id) => />Push it!<\/h2>/.test(readFileSync(source(id), 'utf8')));

  for (const id of pushed) {
    test(`${course.id} ${id}: "Push it!" is marked as optional and has questions with clues and solutions`, () => {
      const html = readFileSync(new URL(`../public/courses/${course.id}/${id}.html`, import.meta.url), 'utf8');
      assert.equal((html.match(/<section class="ckw push-it" data-push>/g) ?? []).length, 1);
      const section = html.split('<section class="ckw push-it" data-push>')[1].split('</section>')[0];
      assert.match(section, /<span class="push-badge">Extra<\/span> [^<]*optional\./);
      const questions = section.split('<div class="q"').slice(1);
      assert.ok(questions.length >= 1 && questions.length <= 3, 'one to three questions');
      for (const question of questions) {
        assert.match(question, /<ol class="ladder">/);
        assert.match(question, /<div class="solution">/);
      }
    });
  }

  test(`${course.id}: the mark is the build's job, so no source writes it by hand`, () => {
    for (const id of live) assert.doesNotMatch(readFileSync(source(id), 'utf8'), /push-it|data-push/, id);
  });
}
