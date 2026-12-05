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

// The only allowed hit: the GitHub owner name in package.json's repository URLs (the account that owns the repo).
// It matches none of the terms above, so the allowlist is empty today; add an entry as [file, term] only for config.
export const ALLOWLIST = [];

const SCANNED = ['src', 'templates', 'docs', 'scripts', 'worker', 'test', 'test-unit', 'public', '.github'];
const ROOT_FILES = ['package.json', 'wrangler.json', 'site.config.mjs', 'README.md', 'CLAUDE.md', 'playwright.config.ts', 'tsconfig.json'];
const TEXT_EXTENSIONS = new Set(['.md', '.mjs', '.js', '.ts', '.html', '.css', '.json', '.yml', '.yaml', '.xml', '.txt', '.py', '.svg', '.template']);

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
        if (pattern.test(line) && !ALLOWLIST.some(([f, t]) => f === relative && t === term)) hits.push(`${relative}:${index + 1} [${term}] ${line.trim().slice(0, 100)}`);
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
