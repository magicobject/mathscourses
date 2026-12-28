import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Checks on every built teacher lesson plan (public/courses/gcse/lessons/). These are properties of the generated HTML,
// so they are read in Node: a browser adds nothing, and 337 page loads in one Playwright test timed out on a busy machine.
// (test/gcse-lessons.spec.ts keeps the checks that need a browser: requests, rendering and printing.)
const PUBLIC = join(import.meta.dirname, '..', 'public');
const LESSONS_DIR = join(PUBLIC, 'courses', 'gcse', 'lessons');
const SITE = 'http://localhost';

const lessonFiles = readdirSync(LESSONS_DIR).filter((name) => name.endsWith('.html')).sort();
const planFiles = lessonFiles.filter((name) => name !== 'index.html');
const readLesson = (name) => readFileSync(join(LESSONS_DIR, name), 'utf8');
const mainOf = (html) => /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';

// The file the site would serve for a URL path: a folder is served from its index.html.
function fileForPath(pathname) {
  const file = join(PUBLIC, decodeURIComponent(pathname));
  if (existsSync(`${file}.html`)) return `${file}.html`;
  return existsSync(file) && statSync(file).isDirectory() ? join(file, 'index.html') : file;
}

test('the lesson folder has the index and a plan for every lesson', () => {
  assert.ok(lessonFiles.includes('index.html'));
  assert.ok(planFiles.length > 300, `only ${planFiles.length} lesson plans were built`);
});

test('every link on every lesson page resolves, and every #anchor is on its page', () => {
  const problems = [];
  const checked = new Set();
  for (const name of lessonFiles) {
    const pagePath = `/courses/gcse/lessons/${name}`;
    for (const [, href] of mainOf(readLesson(name)).matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const url = new URL(href.replaceAll('&amp;', '&'), SITE + pagePath);
      const key = url.pathname + url.search + url.hash;
      if (checked.has(key)) continue;
      checked.add(key);
      const file = fileForPath(url.pathname);
      if (!existsSync(file)) { problems.push(`${pagePath} -> ${key} (no such page)`); continue; }
      if (url.hash.length > 1 && !readFileSync(file, 'utf8').includes(`id="${url.hash.slice(1)}"`)) problems.push(`${pagePath} -> ${key} (no such id)`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked.size > 1000, `only ${checked.size} distinct links were checked`);
});

test('every plan has a summary, the three parts and the links, in that order, with headings that never skip a level', () => {
  const problems = [];
  for (const name of planFiles) {
    const main = mainOf(readLesson(name));
    const h2s = [...main.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]*>/g, ''));
    const sections = h2s.map((text) => text.split(' (')[0].split(':')[0]);
    if (JSON.stringify(sections) !== JSON.stringify(['At a glance', 'Starter', 'Main lesson', 'Plenary', 'Links into the course'])) problems.push(`${name}: h2s ${JSON.stringify(h2s)}`);
    const levels = [...main.matchAll(/<h([1-4])\b/g)].map((m) => Number(m[1]));
    if (levels[0] !== 1) problems.push(`${name}: first heading is h${levels[0]}`);
    levels.forEach((level, i) => { if (i > 0 && level - levels[i - 1] > 1) problems.push(`${name}: heading ${i + 1} skips a level`); });
  }
  assert.deepEqual(problems, []);
});

test('every slip names its question, quotes the question and links to its answer', () => {
  const problems = [];
  for (const name of planFiles) {
    const main = mainOf(readLesson(name));
    const afterHeading = main.split('<h3>Watch for these slips</h3>')[1];
    if (afterHeading === undefined) { problems.push(`${name}: no "Watch for these slips" heading`); continue; }
    const slips = [...afterHeading.split('</section>')[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    if (slips.length === 0) problems.push(`${name}: no slips`);
    for (const slip of slips) {
      const n = /<a\b[^>]*>Question (\d+)<\/a>/.exec(slip)?.[1];
      if (!n) { problems.push(`${name}: a slip has no question link`); continue; }
      if (!/<span class="lesson-stem">\s*\S[\s\S]*?<\/span>/.test(slip)) problems.push(`${name} question ${n}: no stem`);
      if (!new RegExp(`<a\\b[^>]*aria-label="Question ${n} answer"[^>]*>\\(answer\\)</a>`).test(slip)) problems.push(`${name} question ${n}: no answer link`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every plan is noindex and has a plan title', () => {
  const problems = [];
  for (const name of planFiles) {
    const html = readLesson(name);
    if (!/<meta name="robots" content="[^"]*noindex/.test(html)) problems.push(`${name}: not noindex`);
    if (!/<title>[^<]*Teacher lesson plan/.test(html)) problems.push(`${name}: title`);
  }
  assert.deepEqual(problems, []);
});
