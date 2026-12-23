// Pictures for University Maths glossary terms: one file per subject in term-figures/<subject id>.mjs, each exporting
// FIGS = { '<term id>': '<svg ...>' }. They are shown large on the glossary page and in the pop-up from a dotted word
// (scripts/term-figures-lib.mjs, docs/glossary-structure.md section 4). Drawn with the A-level helpers
// (src/book/alevel/term-figures/draw.mjs), styled by public/css/book-alevel.css.
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const folder = join(dirname(fileURLToPath(import.meta.url)), 'term-figures');
const files = readdirSync(folder).filter((file) => file.endsWith('.mjs')).sort();
const pictures = (await Promise.all(files.map(async (file) => Object.entries((await import(pathToFileURL(join(folder, file)).href)).FIGS)))).flat();

/** The build needs an aria-label on every term picture; the A-level helpers name a picture by its <title>, so it is copied from there. */
const withAriaLabel = (svg) => svg.replace(/^<svg /, `<svg aria-label="${svg.match(/<title[^>]*>([^<]*)<\/title>/)[1].replaceAll('"', '&quot;')}" `);

export const TERM_FIGURES = Object.fromEntries(pictures.map(([id, svg]) => [id, withAriaLabel(svg)]));
if (Object.keys(TERM_FIGURES).length !== pictures.length) throw new Error('university term-figures: two files draw the same term');
