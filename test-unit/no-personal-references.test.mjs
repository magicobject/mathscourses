// Boundary rule (CLAUDE.md): no personal reference to the author anywhere on this site or in this repo.
// Scans every hand-written source folder and the built public/ output for the terms below and fails on any hit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, relative as relativePath, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// "wright" and "greg" only count as whole names: "Playwright" and "aggregate" are fine.
export const FORBIDDEN_TERMS = [
  ['greg', /(?<![a-z])greg(?![a-z])/i],
  ['wright', /(?<![Pp]lay|PLAY)(?:[Ww]right|WRIGHT)/], // case matters: ArrowRight and drawRightAngle are code, not a name
  ['wrightmaths', /wrightmaths/i],
  ['07449', /07449/],
  ['447449301083', /447449301083/],
  ['301083', /301083/],
  ['magicobject@', /magicobject@/i],
  ['info@', /info@/i],
  ['mediawright', /mediawright/i],
  ['wm- prefix (the old storage keys and events)', /\bwm-(?!test-lock)/], // the test lock folder's name is internal to git
  ['leominster', /leominster/i],
  ['herefordshire', /herefordshire/i],
];

// Decision (5 Dec 2026): the privacy page names the data controller, and nowhere else does. That is the one allowed
// hit: the term "wright", in the privacy page's source and its built page, on the line that holds exactly the controller
// sentence below. Each entry is [file, term, the text the line must contain].
// Decision (9 Dec 2026): the owner chose to sign one page, the self-paced learning page, with his first name. That adds
// exactly two entries: the term "greg", in that page's source and its built page, on the sign-off line only. Never add another.
export const CONTROLLER_NAME = 'Gregory Wright';
export const CONTROLLER_SENTENCE = `The data controller for this site is ${CONTROLLER_NAME}, who is responsible for the information described on this page.`;
export const SIGN_OFF_LINE = '<p class="sign-off">Greg</p>';
export const ALLOWLIST = [
  ['src/pages/privacy.html', 'wright', CONTROLLER_SENTENCE],
  ['public/privacy.html', 'wright', CONTROLLER_SENTENCE],
  ['src/pages/self-paced-learning.html', 'greg', SIGN_OFF_LINE],
  ['public/self-paced-learning.html', 'greg', SIGN_OFF_LINE],
];

const SCANNED = ['src', 'templates', 'docs', 'scripts', 'worker', 'test', 'test-unit', 'public', '.github'];
const ROOT_FILES = ['package.json', 'wrangler.json', 'site.config.mjs', 'README.md', 'CLAUDE.md', 'playwright.config.ts', 'tsconfig.json'];
const TEXT_EXTENSIONS = new Set(['.md', '.mjs', '.js', '.ts', '.html', '.css', '.json', '.yml', '.yaml', '.xml', '.txt', '.py', '.svg', '.template', '.csv']);

function* textFilesUnder(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (name !== 'node_modules' && name !== 'audio') yield* textFilesUnder(path); }
    else if (TEXT_EXTENSIONS.has(extname(name)) || name === 'headers.template') yield path;
  }
}

const filesToScan = () => [
  ...ROOT_FILES.map((f) => join(ROOT, f)),
  ...SCANNED.flatMap((d) => [...textFilesUnder(join(ROOT, d))]),
];

test('no source, doc, script, Worker, test or built file mentions the author or his contact details', () => {
  const hits = [];
  for (const file of filesToScan()) {
    // this file lists the terms, so it is the one place they may appear
    if (file.endsWith('no-personal-references.test.mjs')) continue;
    const relative = relativePath(ROOT, file).split(sep).join('/');
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const [term, pattern] of FORBIDDEN_TERMS) {
        if (pattern.test(line) && !ALLOWLIST.some(([f, t, mustContain]) => f === relative && t === term && line.includes(mustContain))) hits.push(`${relative}:${index + 1} [${term}] ${line.trim().slice(0, 100)}`);
      }
    });
  }
  assert.deepEqual(hits, []);
});

test('the recordings manifests carry no personal reference either', () => {
  for (const name of ['manifest.json', 'review.json']) {
    const path = join(ROOT, 'public/audio/book', name);
    let text;
    try { text = readFileSync(path, 'utf8'); } catch { continue; }
    // clip names are hex hashes, so only the word terms apply (a hash can contain digits such as 07449)
    for (const [term, pattern] of FORBIDDEN_TERMS.filter(([, p]) => /[a-z]/i.test(p.source))) assert.ok(!pattern.test(text), `${name} mentions ${term}`);
  }
});

test('the scan really covers the built pages (so a hit in public/*.html would be caught)', () => {
  const built = filesToScan().filter((f) => f.endsWith('index.html') && f.includes('public'));
  assert.ok(built.length > 0, 'run npm run build first');
});

// ---------- the one allowed exception (R1, decision 5 Dec 2026) ----------

test('the allowlist is only "wright" on the controller sentence (privacy page) and "greg" on the sign-off line (self-paced learning page), each in its source and built page', () => {
  assert.deepEqual(ALLOWLIST, [
    ['src/pages/privacy.html', 'wright', CONTROLLER_SENTENCE],
    ['public/privacy.html', 'wright', CONTROLLER_SENTENCE],
    ['src/pages/self-paced-learning.html', 'greg', SIGN_OFF_LINE],
    ['public/self-paced-learning.html', 'greg', SIGN_OFF_LINE],
  ]);
});

test('the controller is named exactly once on the site, on the privacy page, and nowhere in the repo but its source', () => {
  const counts = {};
  for (const file of filesToScan()) {
    if (file.endsWith('no-personal-references.test.mjs')) continue;
    const found = readFileSync(file, 'utf8').split(CONTROLLER_NAME).length - 1;
    if (found > 0) counts[relativePath(ROOT, file).split(sep).join('/')] = found;
  }
  assert.deepEqual(counts, { 'src/pages/privacy.html': 1, 'public/privacy.html': 1 });
  const builtPrivacy = readFileSync(join(ROOT, 'public/privacy.html'), 'utf8');
  assert.ok(builtPrivacy.includes(`<p>${CONTROLLER_SENTENCE}</p>`), 'the exact controller sentence is on the built privacy page');
});
