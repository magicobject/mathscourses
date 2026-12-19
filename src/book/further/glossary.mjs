// The Further Pure course's glossary, gathered from one file per strand: src/book/further/glossary/<area>.mjs, where <area> is a
// strand id without its "fp-" ("complex" holds the terms whose strand is "fp-complex"). Each file exports
// GLOSSARY_ENTRIES = [{ id, term, def, strand, example?, watch?, flip?, see?, aka? }] and the files are written in parallel.
// The shape every glossary follows is in docs/glossary-structure.md. The build fails on an unknown strand or a duplicate id, and
// test-unit/further-glossary.test.mjs checks the rest (capital letter, definition, example, links, one file per strand).
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const folder = join(dirname(fileURLToPath(import.meta.url)), 'glossary');
const files = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.mjs')).sort() : [];

/** Every entry, with the strand file that holds it. */
export const GLOSSARY_BY_AREA = await Promise.all(files.map(async (file) => {
  const entries = (await import(pathToFileURL(join(folder, file)).href)).GLOSSARY_ENTRIES ?? [];
  return { area: file.replace(/\.mjs$/, ''), entries };
}));

export const GLOSSARY = GLOSSARY_BY_AREA.flatMap(({ entries }) => entries);
