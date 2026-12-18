#!/usr/bin/env node
// A snapshot of a built site: a fingerprint of every file in public/, and which files each one refers to. Two builds
// of the same source are the same byte for byte once WM_BUILD_ID is pinned (checked by hand on 18 Dec 2026: 1,836
// files, twice), so two snapshots that agree on a page and on everything that page loads mean the page cannot behave
// differently. scripts/affected-apps.mjs compares the snapshot of a PR with the snapshot of main. If a build ever
// stopped being repeatable, files would look changed that are not, and more tests would run, never fewer.
//
// As a command: `node scripts/built-site-snapshot.mjs <public folder> <file to write>`.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The build id both builds of a comparison use, so the `?v=` on every stylesheet and script link is the same. */
export const COMPARISON_BUILD_ID = 'compare';

const textKindOf = (path) => (path.endsWith('.html') ? 'html' : path.endsWith('.css') ? 'css' : /\.m?js$/.test(path) ? 'script' : null);

/** The addresses a file refers to that are loaded with it: never an `<a href>` link to another page. */
function referencesIn(kind, text) {
  if (kind === 'html') {
    const found = [];
    for (const tag of text.matchAll(/<(link|script|img|source|audio|video|image|use|object|embed|iframe)\b[^>]*>/gi)) {
      for (const attribute of tag[0].matchAll(/\s(?:href|src|xlink:href|data|poster)=(?:"([^"]*)"|'([^']*)')/gi)) found.push(attribute[1] ?? attribute[2]);
      for (const srcset of tag[0].matchAll(/\ssrcset=(?:"([^"]*)"|'([^']*)')/gi)) for (const part of (srcset[1] ?? srcset[2]).split(',')) found.push(part.trim().split(/\s+/)[0]);
    }
    // The contact form and the feedback box name the scripts they load later in data-...-src attributes.
    for (const laterScript of text.matchAll(/\sdata-[a-z-]+-src=(?:"([^"]*)"|'([^']*)')/gi)) found.push(laterScript[1] ?? laterScript[2]);
    for (const inlineStyleUrl of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) found.push(inlineStyleUrl[1]);
    return found;
  }
  if (kind === 'css') {
    return [...text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g), ...text.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map((found) => found[1]);
  }
  // a script: what it imports, now or later
  return [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)].map((found) => found[1]);
}

/** A reference as a path inside public/, or null when it points outside the site or at nothing loadable. */
function builtPathOf(reference, fromPath) {
  const address = reference.split('#')[0].split('?')[0];
  if (!address || /^[a-z][a-z0-9+.-]*:/i.test(address) || address.startsWith('//')) return null;
  const resolved = address.startsWith('/') ? posix.normalize(address.slice(1)) : posix.normalize(posix.join(posix.dirname(fromPath), address));
  return resolved.startsWith('..') ? null : resolved;
}

/**
 * @param {string} publicFolder
 * @returns {{ fingerprints: Record<string, string>, references: Record<string, string[]> }} keyed by path inside public/
 */
export function snapshotOf(publicFolder) {
  const fingerprints = {};
  const references = {};
  const visit = (folder, pathPrefix) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const builtPath = pathPrefix + entry.name;
      if (entry.isDirectory()) { visit(`${folder}/${entry.name}`, `${builtPath}/`); continue; }
      const bytes = readFileSync(`${folder}/${entry.name}`);
      fingerprints[builtPath] = createHash('sha256').update(bytes).digest('hex');
      const kind = textKindOf(builtPath);
      if (!kind) continue;
      const referenced = new Set(referencesIn(kind, bytes.toString('utf8')).map((reference) => builtPathOf(reference, builtPath)).filter(Boolean));
      referenced.delete(builtPath);
      if (referenced.size) references[builtPath] = [...referenced].sort();
    }
  };
  visit(publicFolder, '');
  return { fingerprints, references };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [publicFolder, outPath] = process.argv.slice(2);
  if (!publicFolder || !outPath) {
    console.error('usage: node scripts/built-site-snapshot.mjs <public folder> <file to write>');
    process.exit(2);
  }
  const snapshot = snapshotOf(publicFolder);
  writeFileSync(outPath, JSON.stringify(snapshot));
  console.error(`built-site-snapshot: ${Object.keys(snapshot.fingerprints).length} files in ${publicFolder}.`);
}
