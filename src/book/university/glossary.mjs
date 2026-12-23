// The University Maths glossary, gathered from src/book/university/glossary/: one file per subject, named after the
// subject's id and written by whoever writes that subject, plus everyday.mjs for the general words that belong to no
// one subject. Each file exports GLOSSARY_ENTRIES in the shape of docs/glossary-structure.md, except that an entry has
// no `strand`: it is filled in here from the file it is in, so it is written once and cannot be wrong.
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { STRANDS, SUBJECTS } from './subjects.mjs';

/** The area of the glossary for words used in every subject. It is not an area of maths, so it is not in STRANDS. */
export const EVERYDAY_STRAND = 'uni-everyday';
export const GLOSSARY_STRANDS = { ...STRANDS, [EVERYDAY_STRAND]: { name: 'Everyday words with an exact meaning', short: 'Everyday words' } };

const strandOfFile = new Map([...SUBJECTS.map((subject) => [subject.id, subject.strand]), ['everyday', EVERYDAY_STRAND]]);
const folder = join(dirname(fileURLToPath(import.meta.url)), 'glossary');

/** Every entry, with the file that holds it. */
export const GLOSSARY_BY_FILE = await Promise.all(readdirSync(folder).filter((file) => file.endsWith('.mjs')).sort().map(async (file) => {
  const fileId = file.replace(/\.mjs$/, '');
  const strand = strandOfFile.get(fileId);
  if (!strand) throw new Error(`university glossary: glossary/${file} is not named after a subject in subjects.mjs`);
  const { GLOSSARY_ENTRIES } = await import(pathToFileURL(join(folder, file)).href);
  const entries = GLOSSARY_ENTRIES.map((entry) => {
    if ('strand' in entry) throw new Error(`university glossary: "${entry.id}" has a strand, which comes from its file name (${file}): leave it out`);
    return { ...entry, strand };
  });
  return { fileId, entries };
}));

export const GLOSSARY = GLOSSARY_BY_FILE.flatMap(({ entries }) => entries);
