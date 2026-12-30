// Shared by scripts/freeze-question-ids.mjs and test-unit/book-question-ids-frozen.test.mjs.
// Saved progress is keyed by question ids numbered in page order (addQuestionIds in book-lib.mjs),
// so the order of the questions on every course page is frozen in test-unit/fixtures/question-ids.json.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = fileURLToPath(new URL('..', import.meta.url));
export const fixturePath = join(repoRoot, 'test-unit', 'fixtures', 'question-ids.json');

// Courses whose pages are plain files in src/pages/courses/<course>/ (University Maths: src/pages/university/). GCSE keeps its original bare keys.
const pageCourses = ['gcse', 'a-level', 'a-level-statistics', 'a-level-mechanics', 'further-pure', 'further-statistics', 'university'];
// KS2 and KS3 keep one page.html per mission/unit folder.
// KS2's picture puzzles have a file and ids of their own (scripts/ks2-pictures-lib.mjs).
const folderCourses = {
  ks2: { folder: 'src/book/ks2/missions', file: 'page.html' },
  'ks2-pictures': { folder: 'src/book/ks2/missions', file: 'pictures.html' },
  ks3: { folder: 'src/book/ks3/units', file: 'page.html' },
};

/** The key a page has in the fixture. GCSE pages are keyed by bare name (as before), the rest by "course/page". */
export const fixtureKey = (course, page) => (course === 'gcse' ? page : `${course}/${page}`);

// University Maths has its own folder of pages, outside src/pages/courses/.
const sourceFolderOf = (course) => (course === 'university' ? join(repoRoot, 'src', 'pages', 'university') : join(repoRoot, 'src', 'pages', 'courses', course));

/** The source file for a fixture key. */
export function sourceFileForKey(key) {
  const [course, page] = key.includes('/') ? key.split('/') : ['gcse', key];
  return folderCourses[course]
    ? join(repoRoot, folderCourses[course].folder, page, folderCourses[course].file)
    : join(sourceFolderOf(course), `${page}.html`);
}

/** Every source page that has questions, as fixture keys. */
export function allQuestionPageKeys() {
  const keys = [];
  for (const course of pageCourses) {
    const dir = sourceFolderOf(course);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
      if (questionTexts(readFileSync(join(dir, file), 'utf8')).length > 0) keys.push(fixtureKey(course, file.replace(/\.html$/, '')));
    }
  }
  for (const [course, source] of Object.entries(folderCourses)) {
    const dir = join(repoRoot, source.folder);
    for (const page of readdirSync(dir).sort()) {
      const file = join(dir, page, source.file);
      if (existsSync(file) && questionTexts(readFileSync(file, 'utf8')).length > 0) keys.push(fixtureKey(course, page));
    }
  }
  return keys;
}

/** The start of each question's text, in page order. Line endings are normalised so Windows checkouts agree. */
export function questionTexts(html) {
  return [...html.replace(/\r\n/g, '\n').matchAll(/<div class="q"[^>]*>([\s\S]*?)<\/p>/g)]
    .map((match) => match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80));
}

export const questionTextsOfKey = (key) => questionTexts(readFileSync(sourceFileForKey(key), 'utf8'));
