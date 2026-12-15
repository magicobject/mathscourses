// Finds every faded example ("Now you finish it") on every course and pairs it with the worked example above it.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Course pages: one html file per topic. KS2 and KS3 keep one page.html per mission or unit.
const FLAT_COURSES = ['gcse', 'a-level', 'further-pure', 'a-level-statistics', 'a-level-mechanics', 'further-statistics', 'further-mechanics'];
const FOLDER_COURSES = [
  { course: 'ks2', folder: join('src', 'book', 'ks2', 'missions') },
  { course: 'ks3', folder: join('src', 'book', 'ks3', 'units') },
];

export function coursePageFiles() {
  const pages = [];
  for (const course of FLAT_COURSES) {
    const folder = join(root, 'src', 'pages', 'courses', course);
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.html'))) {
      pages.push({ course, file: `${course}/${file}`, path: join(folder, file) });
    }
  }
  for (const { course, folder } of FOLDER_COURSES) {
    for (const subfolder of readdirSync(join(root, folder))) {
      const path = join(root, folder, subfolder, 'page.html');
      if (existsSync(path)) pages.push({ course, file: `${course}/${subfolder}`, path });
    }
  }
  return pages;
}

// A real HTML tag is "<", a letter, then ">" with no other "<" between, so a maths inequality such as
// {m:0deg<x<360deg} stays as text.
const TAG = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?>/gi;
const textOf = (html) => html.replace(TAG, ' ').replace(/&hellip;/g, ' ').replace(/\s+/g, ' ').trim();

// What an example sets before its steps: the problem line(s), then any figure or manipulative.
function setupOf(blockHtml) {
  return blockHtml.replace(/<h3>[\s\S]*?<\/h3>/, '').split(/<ol|<ul|<details/)[0];
}

export const problemTextOf = (blockHtml) => textOf(setupOf(blockHtml).replace(/<(figure|svg|div)[\s\S]*$/, ''));

// The figure's markup without the ids that differ from page to page, so two identical figures compare equal.
export const figureOf = (blockHtml) => {
  const setup = setupOf(blockHtml);
  const figureStart = setup.search(/<(figure|svg|div)/);
  if (figureStart === -1) return '';
  return setup.slice(figureStart).replace(/\s(id|aria-labelledby)="[^"]*"/g, '').replace(/\s+/g, ' ').trim();
};

// What a problem sets, in order: each {m:...} or {frac:...} expression whole, and each number written in the
// prose (with the + or - in front of it), so a different expression with the same small numbers in it is not
// mistaken for the same problem.
export function setupOfProblem(problem) {
  const prose = problem.replace(/&minus;|−/g, '-').replace(/([+-])\s+(?=\d)/g, '$1');
  return prose.match(/\{[^}]*\}|[+-]?\d+(?:\.\d+)?/g) ?? [];
}

// Every faded example with each worked (not faded) example above it on the same page.
export function fadedPairsOn(html) {
  const pairs = [];
  const workedAbove = [];
  for (const block of html.matchAll(/<div class="worked( faded)?"[^>]*>([\s\S]*?)(?=<div class="worked|<\/section>)/g)) {
    const example = { problem: problemTextOf(block[2]), figure: figureOf(block[2]) };
    if (!block[1]) {
      workedAbove.push(example);
    } else {
      const line = html.slice(0, block.index).split('\n').length;
      for (const worked of workedAbove) pairs.push({ worked, faded: example, line });
    }
  }
  return pairs;
}

// A faded example repeats a worked example when it sets the same problem over the same figure, or the same
// expressions and numbers in the same order: the student could copy the answer from the example above.
export function repeatsWorkedExample({ worked, faded }) {
  if (worked.figure !== faded.figure) return false;
  if (worked.problem === faded.problem) return true;
  const fadedSetup = setupOfProblem(faded.problem);
  const isOneExpression = fadedSetup.length === 1 && fadedSetup[0].startsWith('{');
  return (fadedSetup.length >= 2 || isOneExpression) && fadedSetup.join(' ') === setupOfProblem(worked.problem).join(' ');
}

export function repeatedFadedExamples() {
  const repeats = [];
  for (const { file, path } of coursePageFiles()) {
    for (const pair of fadedPairsOn(readFileSync(path, 'utf8'))) {
      if (repeatsWorkedExample(pair)) repeats.push({ file, ...pair });
    }
  }
  return repeats;
}
