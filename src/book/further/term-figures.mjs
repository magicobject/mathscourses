// Pictures for Further Pure glossary terms: { '<term id>': '<svg ...>' }. One file per strand in term-figures/<area>.mjs (the same
// names as glossary/<area>.mjs), each exporting FIGS; this file joins them. They are loaded by scripts/term-figures-lib.mjs and appear
// large on the glossary page and in the pop-up from a dotted word. They are drawn with the A-level helpers
// (src/book/alevel/term-figures/draw.mjs) and styled by public/css/book-alevel.css, which this course loads.
// docs/glossary-structure.md, section "Diagrams".
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { scaleNumbersOnTop } from './scale-numbers.mjs';

const folder = join(dirname(fileURLToPath(import.meta.url)), 'term-figures');
const files = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.mjs')).sort() : [];

const joined = Object.assign({}, ...(await Promise.all(files.map(async (file) => (await import(pathToFileURL(join(folder, file)).href)).FIGS ?? {}))));

/** The build needs an aria-label on every term picture; the A-level helpers name a picture with aria-labelledby, so add the label from its <title>. */
const withAriaLabel = (svg) => (/aria-label="/.test(svg) ? svg : svg.replace(/^<svg /, (open) => `${open}aria-label="${(svg.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? '').replaceAll('"', '&quot;')}" `));

// Only a graph (it has axes) has scale numbers to bring to the top.
const isGraph = (svg) => svg.includes('class="axis"');

export const TERM_FIGURES = Object.fromEntries(Object.entries(joined).map(([id, svg]) => [id, withAriaLabel(isGraph(svg) ? scaleNumbersOnTop(svg) : svg)]));
