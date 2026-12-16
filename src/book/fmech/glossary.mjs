// The Further Mechanics course's own glossary terms, gathered from one file per topic: src/book/fmech/glossary/<id>.mjs,
// each exporting GLOSSARY_ENTRIES = [{ id, term, def, strand, example?, watch?, flip?, see? }], so two topic branches
// never edit the same file (docs/further-mechanics-plan.md, section 6). The file name must be a topic id, an entry's
// strand must be a strand of this book, and entry ids are unique across the files: the build and
// test-unit/fmech.test.mjs refuse anything else. Empty until the first topic adds terms. The build refuses a term in a book with no glossary page
// before then (scripts/topic-book-lib.mjs, checkGlossaryHasAPage), so none can be silently lost.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const folder = join(dirname(fileURLToPath(import.meta.url)), 'glossary');
const files = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.mjs')).sort() : [];

/** Every entry, with the topic whose file holds it. */
export const GLOSSARY_BY_TOPIC = await Promise.all(files.map(async (file) => {
  const entries = (await import(pathToFileURL(join(folder, file)).href)).GLOSSARY_ENTRIES ?? [];
  return { topicId: file.replace(/\.mjs$/, ''), entries };
}));

export const GLOSSARY = GLOSSARY_BY_TOPIC.flatMap(({ entries }) => entries);
