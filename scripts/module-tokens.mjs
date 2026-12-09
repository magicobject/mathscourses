// Content-based cache-busting for the hand-written ES modules in public/js.
//
// The source modules import each other with plain paths (`import { x } from './book-speech.mjs'`), so they
// run unchanged under Node (the unit tests) and in a browser. The build writes a rewritten copy of every module
// to public/js/built/ (not in git) where each relative import carries `?m=<token>`. The token is a hash of the
// imported module's own text plus the tokens of everything it imports in turn, so a change anywhere down the chain
// changes the URL of every module that depends on it, and of no other. Pages load their entry modules from built/.

import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const BUILT_DIR_NAME = 'built';

// `from './x.mjs'`, `import './x.mjs'` and `import('./x.mjs')`, in single or double quotes. A leftover `?query` is not matched,
// so a hand-written token fails loudly (see findHandWrittenTokens) instead of being silently kept.
const RELATIVE_IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])\.\/([A-Za-z0-9_-]+\.mjs)\2/g;
const DYNAMIC_IMPORT = /\bimport\s*\(\s*(['"])\.\/([A-Za-z0-9_-]+\.mjs)\1/g;
// Any import specifier that starts with ./ or ../, whatever follows: used to catch the ones RELATIVE_IMPORT cannot rewrite.
const ANY_RELATIVE_SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]*)\1/g;
const HAND_WRITTEN_TOKEN = /\.mjs\?[^'"]*['"]/g;

/** The names (file names in the same folder) of the modules that `sourceText` imports with a relative path. */
export function relativeImportsOf(sourceText) {
  return [...new Set([...sourceText.matchAll(RELATIVE_IMPORT)].map((match) => match[3]))];
}

/** The modules that `sourceText` loads with a dynamic `import('./x.mjs')`. */
export function dynamicImportsOf(sourceText) {
  return [...new Set([...sourceText.matchAll(DYNAMIC_IMPORT)].map((match) => match[2]))];
}

/**
 * Relative import specifiers the rewrite would silently skip (`./sub/x.mjs`, `./a.b.mjs`, `../x.mjs`, `./x.js`).
 * Left alone they would load without a token, so the build refuses them.
 */
export function findUnrewritableImports(sourceText) {
  const rewritable = new Set(relativeImportsOf(sourceText).map((name) => `./${name}`));
  return [...sourceText.matchAll(ANY_RELATIVE_SPECIFIER)].map((match) => match[2]).filter((specifier) => !rewritable.has(specifier));
}

/** Imports that still carry a hand-written `?query`: the build refuses them, because they would never be rewritten. */
export function findHandWrittenTokens(sourceText) {
  return sourceText.match(HAND_WRITTEN_TOKEN) ?? [];
}

/**
 * Token for every module: moduleSources is a Map of file name -> source text.
 * A module's token covers its own text and the tokens of its imports. An import cycle is an error (the tokens could not be defined).
 * A module reached by a dynamic `import()` also covers `buildId`: the server ignores query strings on static files, so an
 * immutable old importer could fetch an old-token URL and be handed (and cache) the new file; a per-build token on the
 * module, and through the chain on everything that imports it, stops an old URL from ever meaning a new file.
 */
export function computeModuleTokens(moduleSources, buildId = '') {
  const tokens = new Map();
  const dynamicTargets = new Set([...moduleSources.values()].flatMap(dynamicImportsOf));
  const inProgress = [];
  const tokenOf = (name) => {
    if (tokens.has(name)) return tokens.get(name);
    if (inProgress.includes(name)) throw new Error(`module import cycle: ${[...inProgress, name].join(' -> ')}`);
    const sourceText = moduleSources.get(name);
    if (sourceText === undefined) throw new Error(`${inProgress.at(-1)} imports ./${name}, which does not exist`);
    inProgress.push(name);
    const hash = createHash('sha256').update(sourceText);
    if (dynamicTargets.has(name)) hash.update(`
build:${buildId}`);
    for (const dependency of relativeImportsOf(sourceText).sort()) hash.update(`\n${dependency}:${tokenOf(dependency)}`);
    inProgress.pop();
    const token = hash.digest('hex').slice(0, 10);
    tokens.set(name, token);
    return token;
  };
  for (const name of moduleSources.keys()) tokenOf(name);
  return tokens;
}

/** The source with every relative module import given its `?m=<token>`. */
export function addTokensToImports(sourceText, tokens) {
  return sourceText.replace(RELATIVE_IMPORT, (_whole, lead, quote, name) => `${lead}${quote}./${name}?m=${tokens.get(name)}${quote}`);
}

/** Write public/js/built/*.mjs from public/js/*.mjs (called by the build with the build id). Returns the token of every module. */
export function writeTokenedModules(root, buildId) {
  const sourceDir = join(root, 'public', 'js');
  const builtDir = join(sourceDir, BUILT_DIR_NAME);
  const moduleSources = new Map(
    readdirSync(sourceDir).filter((file) => file.endsWith('.mjs')).sort().map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')]),
  );
  for (const [file, sourceText] of moduleSources) {
    const leftovers = findHandWrittenTokens(sourceText);
    if (leftovers.length) throw new Error(`public/js/${file} has a hand-written module token (${leftovers.join(', ')}); the build adds them`);
    const unrewritable = findUnrewritableImports(sourceText);
    if (unrewritable.length) throw new Error(`public/js/${file} has relative imports the build cannot give a token (${unrewritable.join(', ')}); use './name.mjs' in the same folder`);
  }
  const tokens = computeModuleTokens(moduleSources, buildId);
  rmSync(builtDir, { recursive: true, force: true }); // no orphans from renamed or deleted modules
  mkdirSync(builtDir, { recursive: true });
  for (const [file, sourceText] of moduleSources) writeFileSync(join(builtDir, file), addTokensToImports(sourceText, tokens));
  console.log(`built public/js/${BUILT_DIR_NAME}/ (${moduleSources.size} modules with content-hash import tokens)`);
  return tokens;
}
