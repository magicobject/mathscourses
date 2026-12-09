// The cache-busting token on the hand-written modules' imports is made by the build from the modules' content
// (scripts/module-tokens.mjs). Nothing in the source carries a hand-kept number.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addTokensToImports, computeModuleTokens, dynamicImportsOf, findHandWrittenTokens, findUnrewritableImports, relativeImportsOf, writeTokenedModules,
} from '../scripts/module-tokens.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'public', 'js');
const builtDir = join(sourceDir, 'built');

// a -> b -> c, a -> d, and e on its own.
const sampleModules = () => new Map([
  ['a.mjs', "import { b } from './b.mjs';\nimport './d.mjs';\nexport const a = b;\n"],
  ['b.mjs', "import { c } from './c.mjs';\nexport const b = c;\n"],
  ['c.mjs', 'export const c = 1;\n'],
  ['d.mjs', "export const d = () => import('./c.mjs');\n"],
  ['e.mjs', 'export const e = 5;\n'],
]);

test('finds static, side-effect, dynamic and double-quoted relative imports, and ignores other paths', () => {
  const source = [
    "import { x } from './one.mjs';",
    "import './two.mjs';",
    "const m = import('./three.mjs');",
    'import { y } from "./four.mjs";',
    "import { z } from '../elsewhere.mjs';",
    "import { w } from 'https://example.invalid/w.mjs';",
  ].join('\n');
  assert.deepEqual(relativeImportsOf(source).sort(), ['four.mjs', 'one.mjs', 'three.mjs', 'two.mjs']);
});

test('a token is made from content, so the same text always gives the same token', () => {
  assert.deepEqual(computeModuleTokens(sampleModules()), computeModuleTokens(sampleModules()));
});

test('changing one module changes the token of every module that depends on it, and of no other', () => {
  const before = computeModuleTokens(sampleModules());
  const edited = sampleModules();
  edited.set('c.mjs', 'export const c = 2;\n');
  const after = computeModuleTokens(edited);
  const changed = [...before.keys()].filter((name) => before.get(name) !== after.get(name)).sort();
  assert.deepEqual(changed, ['a.mjs', 'b.mjs', 'c.mjs', 'd.mjs']);
  assert.equal(after.get('e.mjs'), before.get('e.mjs'));
});

test('changing a module that nothing imports changes only its own token', () => {
  const before = computeModuleTokens(sampleModules());
  const edited = sampleModules();
  edited.set('a.mjs', `${edited.get('a.mjs')}// a comment\n`);
  const after = computeModuleTokens(edited);
  const changed = [...before.keys()].filter((name) => before.get(name) !== after.get(name));
  assert.deepEqual(changed, ['a.mjs']);
});

test('a module loaded by a dynamic import() takes the build id into its token, and so does everything that imports it', () => {
  // x loads y dynamically; w imports x statically; v imports nothing from them.
  const modules = new Map([
    ['x.mjs', "export const load = () => import('./y.mjs');\n"],
    ['y.mjs', 'export const y = 1;\n'],
    ['w.mjs', "import { load } from './x.mjs';\nexport { load };\n"],
    ['v.mjs', 'export const v = 1;\n'],
  ]);
  assert.deepEqual(dynamicImportsOf(modules.get('x.mjs')), ['y.mjs']);
  const first = computeModuleTokens(modules, 'build-one');
  const second = computeModuleTokens(modules, 'build-two');
  const changed = [...first.keys()].filter((name) => first.get(name) !== second.get(name)).sort();
  assert.deepEqual(changed, ['w.mjs', 'x.mjs', 'y.mjs']);
  assert.equal(first.get('v.mjs'), second.get('v.mjs'));
});

test('a build with no dynamic imports gives the same tokens whatever the build id', () => {
  const staticOnly = () => new Map([['a.mjs', "import './b.mjs';"], ['b.mjs', 'export const b = 1;']]);
  assert.deepEqual(computeModuleTokens(staticOnly(), 'one'), computeModuleTokens(staticOnly(), 'two'));
});

test('relative specifiers the rewrite would skip are found, so the build can refuse them', () => {
  const source = [
    "import { a } from './sub/x.mjs';",
    "import './a.b.mjs';",
    "const m = import('../up.mjs');",
    "import { ok } from './fine.mjs';",
    "import { c } from './plain.js';",
  ].join('\n');
  assert.deepEqual(findUnrewritableImports(source), ['./sub/x.mjs', './a.b.mjs', '../up.mjs', './plain.js']);
  assert.deepEqual(findUnrewritableImports("import { ok } from './fine.mjs';"), []);
});

test('an import cycle and an import of a missing module are build errors', () => {
  assert.throws(
    () => computeModuleTokens(new Map([['a.mjs', "import './b.mjs';"], ['b.mjs', "import './a.mjs';"]])),
    /cycle: a\.mjs -> b\.mjs -> a\.mjs/,
  );
  assert.throws(() => computeModuleTokens(new Map([['a.mjs', "import './gone.mjs';"]])), /does not exist/);
});

test('a hand-written ?query on a relative import is found, so the build can refuse it', () => {
  assert.deepEqual(findHandWrittenTokens("import { x } from './x.mjs?m=3';"), [".mjs?m=3'"]);
  assert.deepEqual(findHandWrittenTokens("import { x } from './x.mjs';"), []);
});

test('the rewrite puts each importing line\'s token on its import and leaves other text alone', () => {
  const modules = sampleModules();
  const tokens = computeModuleTokens(modules);
  const rewritten = addTokensToImports(modules.get('a.mjs'), tokens);
  assert.equal(rewritten, `import { b } from './b.mjs?m=${tokens.get('b.mjs')}';\nimport './d.mjs?m=${tokens.get('d.mjs')}';\nexport const a = b;\n`);
  assert.equal(addTokensToImports('export const e = 5;\n', tokens), 'export const e = 5;\n');
});

test('no module in public/js has a hand-kept ?m= number (the build adds them)', () => {
  const bad = readdirSync(sourceDir)
    .filter((file) => file.endsWith('.mjs'))
    .flatMap((file) => findHandWrittenTokens(readFileSync(join(sourceDir, file), 'utf8')).map((hit) => `${file}: ${hit}`));
  assert.deepEqual(bad, []);
});

test('writeTokenedModules writes the tokened copies to built/ and refuses a hand-written token', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'module-tokens-'));
  try {
    const jsDir = join(tempRoot, 'public', 'js');
    mkdirSync(jsDir, { recursive: true });
    for (const [file, text] of sampleModules()) writeFileSync(join(jsDir, file), text);
    const tokens = writeTokenedModules(tempRoot, 'test-build');
    assert.equal(
      readFileSync(join(jsDir, 'built', 'b.mjs'), 'utf8'),
      `import { c } from './c.mjs?m=${tokens.get('c.mjs')}';\nexport const b = c;\n`,
    );
    writeFileSync(join(jsDir, 'f.mjs'), "import './e.mjs?m=1';\n");
    assert.throws(() => writeTokenedModules(tempRoot, 'test-build'), /hand-written module token/);
    writeFileSync(join(jsDir, 'f.mjs'), "import './sub/e.mjs';\n");
    assert.throws(() => writeTokenedModules(tempRoot, 'test-build'), /cannot give a token/);
    rmSync(join(jsDir, 'f.mjs'));
    // a module removed from the source leaves no orphan in built/
    writeFileSync(join(jsDir, 'g.mjs'), 'export const g = 1;\n');
    writeTokenedModules(tempRoot, 'test-build');
    assert.ok(readdirSync(join(jsDir, 'built')).includes('g.mjs'));
    rmSync(join(jsDir, 'g.mjs'));
    writeTokenedModules(tempRoot, 'test-build');
    assert.ok(!readdirSync(join(jsDir, 'built')).includes('g.mjs'));
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

// The checks below read what the build wrote (npm test and npm run test:quick build first).
const builtModules = () => readdirSync(builtDir).filter((file) => file.endsWith('.mjs'));

test('built output: every relative module import carries a content-hash token', () => {
  const missing = [];
  const wrong = [];
  const sources = new Map(readdirSync(sourceDir).filter((file) => file.endsWith('.mjs')).map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')]));
  // The build id is the ?v= on the built pages' scripts (the same value the build folded into the dynamically imported modules).
  const buildId = /js\/built\/book\.mjs\?v=([0-9A-Za-z_-]+)/.exec(readFileSync(join(root, 'public', 'courses', 'gcse', 'index.html'), 'utf8'))?.[1];
  assert.ok(buildId, 'could not read the build id from the built GCSE page');
  const expected = computeModuleTokens(sources, buildId);
  for (const file of builtModules()) {
    const text = readFileSync(join(builtDir, file), 'utf8');
    for (const match of text.matchAll(/(?:from\s*|\bimport\s*\(?\s*)(['"])\.\/([A-Za-z0-9_-]+\.mjs)(\?[^'"]*)?\1/g)) {
      if (!/^\?m=[0-9a-f]{10}$/.test(match[3] ?? '')) missing.push(`${file}: ${match[2]}`);
      else if (match[3] !== `?m=${expected.get(match[2])}`) wrong.push(`${file}: ${match[2]}`);
    }
  }
  assert.ok(builtModules().includes('book.mjs'), 'public/js/built/book.mjs was not built');
  assert.deepEqual(missing, []);
  assert.deepEqual(wrong, []);
});

test('built output: the entry modules book.mjs, ks2.mjs and ks3.mjs import tokened helpers', () => {
  for (const entry of ['book.mjs', 'ks2.mjs', 'ks3.mjs']) {
    assert.match(readFileSync(join(builtDir, entry), 'utf8'), /from '\.\/[a-z0-9-]+\.mjs\?m=[0-9a-f]{10}'/, entry);
  }
});

test('built pages load their module scripts from js/built/', () => {
  const page = readFileSync(join(root, 'public', 'courses', 'gcse', 'index.html'), 'utf8');
  assert.match(page, /<script type="module" src="\.\.\/\.\.\/js\/built\/book\.mjs\?v=[0-9a-f]+"><\/script>/);
  assert.doesNotMatch(page, /src="[^"]*\/js\/book\.mjs/);
});
