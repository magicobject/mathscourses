// Pictures for glossary terms, shared by every book that has them (GCSE, A-level and the books built by
// build-topic-book.mjs, build-ks2.mjs and build-ks3.mjs). A book keeps its pictures in
// `<dataDir>/term-figures.mjs`, which exports TERM_FIGURES = { '<glossary term id>': '<svg ...>' }. The file is optional.
// The picture appears twice: large on the glossary page, and in the pop-up a student gets from a dotted word on a page.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { figuresFor } from '../src/book/term-figures.mjs';

/** The book's TERM_FIGURES ({} when it has none). A key that is not a glossary term fails the build. */
export async function loadTermFigures(root, dataDir, glossaryById, label) {
  const file = join(root, dataDir, 'term-figures.mjs');
  if (!existsSync(file)) return {};
  const { TERM_FIGURES } = await import(pathToFileURL(file).href);
  for (const [id, svg] of Object.entries(TERM_FIGURES)) {
    if (!glossaryById.has(id)) throw new Error(`${label} term-figures: "${id}" is not a glossary term`);
    if (!/^<svg[\s>]/.test(svg) || !/role="img"/.test(svg) || !/aria-label="[^"]+"/.test(svg)) {
      throw new Error(`${label} term-figures: "${id}" must be an <svg> with role="img" and an aria-label`);
    }
  }
  return TERM_FIGURES;
}

/** Adds the hidden block the pop-up reads its picture from, for the terms the page links. */
export function addTermFigureBlock(html, figures) {
  const used = [...html.matchAll(/data-term="([a-z0-9-]+)"/g)].map((m) => m[1]);
  const figs = figuresFor(used, figures);
  if (!figs.length) return html;
  return `${html}\n<div hidden data-term-figures>${figs.map(([id, svg]) => `<figure data-term-figure="${id}">${svg}</figure>`).join('')}</div>`;
}
