// Sitewide checks for the rules in docs/course-lessons.md that every course must keep and that used to depend on
// reviewers noticing (the table at the end of that guide says which test enforces which rule).
//
// Every check reads each course's page sources. The courses are found by looking in src/pages/courses, so a new course
// (the A-level Mechanics book, say) is checked as soon as its folder exists, with no list to update here.
//
// Where a check finds a real fault that is already in the content, the fault is named in the KNOWN_* lists below or in
// fixtures/course-lessons-known-wording.json. Those lists are there so that NEW faults fail; they are waiting for the
// content to be fixed, and they only shrink. Never add a new page to them to make a build pass: fix the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitList } from '../public/js/book-answer.mjs';
import { coursePageFiles } from './support/faded-examples.mjs';
import { containsToken, isMultipleChoice, plainText, questionsOf, squash } from './support/ks3-lints.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const COURSES_FOLDER = join(ROOT, 'src', 'pages', 'courses');

/** Every page source of every course: one html file per topic, plus KS2 and KS3's page.html per mission or unit. */
function everyCoursePage() {
  const pages = new Map();
  for (const course of readdirSync(COURSES_FOLDER).filter((name) => statSync(join(COURSES_FOLDER, name)).isDirectory())) {
    for (const file of readdirSync(join(COURSES_FOLDER, course)).filter((name) => name.endsWith('.html') && name !== 'audio-review.html')) {
      pages.set(`${course}/${file}`, join(COURSES_FOLDER, course, file));
    }
  }
  for (const { file, path } of coursePageFiles()) if (!pages.has(file) && !file.includes('.html')) pages.set(file, path);
  return [...pages].map(([file, path]) => ({ file, course: file.split('/')[0], html: readFileSync(path, 'utf8') }));
}
const coursePages = everyCoursePage();

const attributeOf = (question, name) => (question.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? '').replace(/&quot;/g, '"');
const questionTextOf = (question) => question.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
const typedQuestionsOf = (html) => questionsOf(html).filter((question) => !isMultipleChoice(question));
const figureWordsOf = (question) => [...question.matchAll(/<(?:title|desc)[^>]*>[\s\S]*?<\/(?:title|desc)>/g)].map((match) => match[0]);

test('every course is found, so none of the checks below passes by scanning nothing', () => {
  const courses = new Set(coursePages.map((page) => page.course));
  for (const course of ['a-level', 'a-level-statistics', 'further-pure', 'gcse', 'ks2', 'ks3']) assert.ok(courses.has(course), `${course} was not found`);
  assert.ok(coursePages.length > 400, `only ${coursePages.length} pages found`);
  const typedCount = coursePages.reduce((total, page) => total + typedQuestionsOf(page.html).length, 0);
  assert.ok(typedCount > 10000, `only ${typedCount} typed questions found`);
});

// ---------------------------------------------------------------------------------------------------------------
// Wording (guide section 2): "just", "simply", "easy", "obviously" and "clearly" are banned.
// Many pages still use one of them, often harmlessly ("as simply as possible", "easy ones" for estimating) and
// sometimes not ("is easy"). Each page's current count is in the known file: a page may not say any of these more
// often than that, and a page not in the file may not say them at all. Lower a count when you fix a page.
// ---------------------------------------------------------------------------------------------------------------
const BANNED_WORDS = ['just', 'simply', 'easy', 'easily', 'obviously', 'clearly'];
const knownWording = JSON.parse(readFileSync(new URL('./fixtures/course-lessons-known-wording.json', import.meta.url), 'utf8'));

/** How many times each banned word appears in the words a student reads on a page source. */
export function bannedWordCounts(html) {
  const text = plainText(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')).toLowerCase();
  const counts = {};
  for (const word of BANNED_WORDS) {
    const count = (text.match(new RegExp(`(?<![\\w-])${word}(?![\\w])`, 'g')) ?? []).length;
    if (count > 0) counts[word] = count;
  }
  return counts;
}

test('the banned-word counter finds the words and leaves similar words alone', () => {
  assert.deepEqual(bannedWordCounts('<p>This is just easy. It is {m:x} just so, obviously.</p>'), { just: 2, easy: 1, obviously: 1 });
  assert.deepEqual(bannedWordCounts('<p>A justice system is uneasy about clearance.</p>'), {});
  assert.deepEqual(bannedWordCounts('<script>just easy</script><p>Fine.</p>'), {});
});

test('no page says just, simply, easy, easily, obviously or clearly more often than it did when this check was added', () => {
  const overLimit = [];
  for (const { file, html } of coursePages) {
    const allowed = knownWording[file] ?? {};
    for (const [word, count] of Object.entries(bannedWordCounts(html))) {
      if (count > (allowed[word] ?? 0)) overLimit.push(`${file}: "${word}" appears ${count} times, allowed ${allowed[word] ?? 0}`);
    }
  }
  assert.deepEqual(overLimit, []);
});

test('the known-wording file names real pages and real words, and never the A-level Mechanics book', () => {
  for (const [file, words] of Object.entries(knownWording)) {
    assert.ok(coursePages.some((page) => page.file === file), `${file} is not a course page`);
    assert.ok(!file.startsWith('a-level-mechanics/'), `${file}: the Mechanics book is checked from its first page`);
    for (const [word, count] of Object.entries(words)) assert.ok(BANNED_WORDS.includes(word) && Number.isInteger(count) && count > 0, `${file}: bad entry for ${word}`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// Answers given away (guide section 1, second fault).
// ---------------------------------------------------------------------------------------------------------------
/** A fault already on a page: the page, and the start of the question it is on. Delete the entry when the question is fixed. */
const isKnown = (known, file, text) => known.some((entry) => entry.file === file && text.startsWith(entry.questionStartsWith));

// "Type it like ..." shows the right form, never the right value.
const KNOWN_TYPE_IT_LIKE_SAMPLES_THAT_ARE_THE_ANSWER = [
  { file: 'a-level/vectors-2d.html', questionStartsWith: '1/2(a+b)' },
  { file: 'a-level/vectors-2d.html', questionStartsWith: 'a+1/2c' },
  { file: 'further-pure/argand-modulus-argument.html', questionStartsWith: '5' },
  { file: 'further-pure/complex-loci.html', questionStartsWith: '3-2i' },
  { file: 'further-pure/de-moivre.html', questionStartsWith: '1/2+sqrt(3)i/2' },
  { file: 'further-pure/further-loci-transformations.html', questionStartsWith: '3sqrt(2)' },
  { file: 'further-pure/t-formulae.html', questionStartsWith: '3pi/4' },
];

/** The "Type it like ..." sample in a question's text, if it has one. */
export const typeItLikeSampleOf = (questionHtml) => plainText(questionTextOf(questionHtml)).match(/Type it like ([^.]*(?:\.\d[^.]*)*)\./i)?.[1];

test('the "Type it like" finder reads the sample and ignores a full stop inside a number', () => {
  assert.equal(typeItLikeSampleOf('<p class="qtext">Find x. Type it like 3.5 or 2/3.</p>'), '3.5 or 2/3');
  assert.equal(typeItLikeSampleOf('<p class="qtext">Find x.</p>'), undefined);
});

test('no "Type it like" sample is itself the answer, except the ones already listed', () => {
  const faults = [];
  for (const { file, html } of coursePages) {
    for (const question of typedQuestionsOf(html)) {
      const sample = typeItLikeSampleOf(question);
      if (sample === undefined) continue;
      const keys = splitList(attributeOf(question, 'data-answers'));
      if (!keys.some((key) => squash(key) === squash(sample))) continue;
      const entry = `${file}: sample "${sample.trim()}" is the answer`;
      if (isKnown(KNOWN_TYPE_IT_LIKE_SAMPLES_THAT_ARE_THE_ANSWER, file, sample.trim())) continue;
      faults.push(entry);
    }
  }
  assert.deepEqual(faults, []);
});

test('every listed "Type it like" fault is still there (fix the question, then delete its entry)', () => {
  const stillThere = KNOWN_TYPE_IT_LIKE_SAMPLES_THAT_ARE_THE_ANSWER.filter(({ file, questionStartsWith }) => {
    const page = coursePages.find((candidate) => candidate.file === file);
    return typedQuestionsOf(page.html).some((question) => {
      const sample = typeItLikeSampleOf(question)?.trim();
      return sample?.startsWith(questionStartsWith) && splitList(attributeOf(question, 'data-answers')).some((key) => squash(key) === squash(sample));
    });
  });
  assert.deepEqual(stillThere, KNOWN_TYPE_IT_LIKE_SAMPLES_THAT_ARE_THE_ANSWER);
});

// A figure's title and description are read aloud before the student answers, so they never say the answer.
// (KS3 checks this in test-unit/ks3.test.mjs and ks3-lints.test.mjs; this runs the same idea over every course.)
const KNOWN_FIGURES_THAT_GIVE_A_TYPED_ANSWER = [
  { file: 'gcse/bearings.html', questionStartsWith: 'The key is 128' },
  { file: 'gcse/place-value.html', questionStartsWith: 'The key is 5.2' },
  { file: 'gcse/probability-basics.html', questionStartsWith: 'The key is 0.4' },
  { file: 'gcse/shapes-angles.html', questionStartsWith: 'The key is 123' },
  { file: 'ks2/y4-data', questionStartsWith: 'The key is 750' },
  { file: 'ks2/y4-rounding', questionStartsWith: 'The key is 300' },
];
const KNOWN_FIGURES_THAT_GIVE_A_CHOICE_ANSWER = [
  { file: 'gcse/constructions-loci.html', questionStartsWith: 'The right option is Region R' },
  { file: 'gcse/fractions.html', questionStartsWith: 'The right option is 3/5' },
  { file: 'gcse/place-value.html', questionStartsWith: 'The right option is 9,101' },
  { file: 'ks2/y6-coordinates', questionStartsWith: 'The right option is The y-axis' },
];

/** Typed questions whose first listed answer (3 or more characters) is whole in a figure title or description. */
export function typedAnswersInFigures(html) {
  const found = [];
  for (const question of typedQuestionsOf(html)) {
    const key = splitList(attributeOf(question, 'data-answers'))[0];
    if (key === undefined || squash(key).length < 3) continue;
    if (figureWordsOf(question).some((figureWords) => containsToken(key, figureWords))) found.push(`The key is ${key}`);
  }
  return found;
}

/** Choice questions whose right option (3 or more characters) is whole in a figure title or description that does not list every option. */
export function choiceAnswersInFigures(html) {
  const found = [];
  for (const question of questionsOf(html).filter(isMultipleChoice)) {
    const options = [...(question.split('<ul class="options">')[1] ?? '').split('</ul>')[0].matchAll(/<li((?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/li>/g)];
    const right = options.find(([, attributes]) => /(?:^|\s)data-correct(?:\s|=|$)/.test(attributes));
    if (right === undefined || squash(right[2]).length < 3) continue;
    const givesAway = figureWordsOf(question).some((figureWords) => !options.every(([, , text]) => containsToken(text, figureWords)) && containsToken(right[2], figureWords));
    if (givesAway) found.push(`The right option is ${plainText(right[2])}`);
  }
  return found;
}

test('the figure finders catch a title that says the answer and leave a plain figure alone', () => {
  const typed = (figure) => `<div class="q" data-answers="128" data-mode="value"><p class="qtext">Find the angle.</p>${figure}</div>`;
  assert.deepEqual(typedAnswersInFigures(typed('<figure><svg><title>Angle of 128 degrees</title></svg></figure>')), ['The key is 128']);
  assert.deepEqual(typedAnswersInFigures(typed('<figure><svg><title>Angle of 1280 degrees</title></svg></figure>')), []);
  assert.deepEqual(typedAnswersInFigures(typed('<figure><svg><title>An angle</title></svg></figure>')), []);
});

test('no figure says the typed answer to its question, except the ones already listed', () => {
  const faults = coursePages.flatMap(({ file, html }) => typedAnswersInFigures(html).filter((text) => !isKnown(KNOWN_FIGURES_THAT_GIVE_A_TYPED_ANSWER, file, text)).map((text) => `${file}: ${text}`));
  assert.deepEqual(faults, []);
});

test('no figure says the right option of its multiple-choice question, except the ones already listed', () => {
  const faults = coursePages.flatMap(({ file, html }) => choiceAnswersInFigures(html).filter((text) => !isKnown(KNOWN_FIGURES_THAT_GIVE_A_CHOICE_ANSWER, file, text)).map((text) => `${file}: ${text}`));
  assert.deepEqual(faults, []);
});

test('every listed figure fault is still there (fix the figure, then delete its entry)', () => {
  const stillThere = (known, finder) => known.filter(({ file, questionStartsWith }) => finder(coursePages.find((page) => page.file === file).html).some((text) => text.startsWith(questionStartsWith)));
  assert.deepEqual(stillThere(KNOWN_FIGURES_THAT_GIVE_A_TYPED_ANSWER, typedAnswersInFigures), KNOWN_FIGURES_THAT_GIVE_A_TYPED_ANSWER);
  assert.deepEqual(stillThere(KNOWN_FIGURES_THAT_GIVE_A_CHOICE_ANSWER, choiceAnswersInFigures), KNOWN_FIGURES_THAT_GIVE_A_CHOICE_ANSWER);
});

// ---------------------------------------------------------------------------------------------------------------
// No external links in any course (CLAUDE.md: links stay inside this site). Reads the built pages, so it needs a build.
// The site's own header and footer sit outside <main> and are not part of a course.
// ---------------------------------------------------------------------------------------------------------------
/** Every link, form target or area in the page's main content that leaves the site. */
export const externalLinksInMain = (html) => {
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  return [...main.matchAll(/<(?:a|area|form)\b[^>]*\b(?:href|action)="((?:https?:)?\/\/[^"]*)"/gi)].map((match) => match[1]);
};

test('the external-link finder sees a link that leaves the site and ignores a local one', () => {
  assert.deepEqual(externalLinksInMain('<main><a href="https://example.org/x">x</a><a href="/courses/">y</a></main>'), ['https://example.org/x']);
  assert.deepEqual(externalLinksInMain('<a href="https://example.org">outside main</a><main><a href="a.html">z</a></main>'), []);
});

const builtCoursePages = (folder = join(ROOT, 'public', 'courses')) =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return name === 'audio' || name === 'built' ? [] : builtCoursePages(path);
    return name.endsWith('.html') ? [path] : [];
  });

test('no built course page links outside the site from its main content', { skip: !existsSync(join(ROOT, 'public', 'courses', 'index.html')) && 'run npm run build first' }, () => {
  const pages = builtCoursePages();
  assert.ok(pages.length > 600, `only ${pages.length} built pages found`);
  const faults = pages.flatMap((path) => externalLinksInMain(readFileSync(path, 'utf8')).map((link) => `${path.slice(ROOT.length)}: ${link}`));
  assert.deepEqual(faults, []);
});
