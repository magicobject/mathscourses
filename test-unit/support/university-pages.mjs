// The University Maths sources, read once for the unit tests: every page, and which of them are subjects.
import { readFileSync, readdirSync } from 'node:fs';
import { SUBJECTS } from '../../src/book/university/subjects.mjs';

const folder = new URL('../../src/pages/university/', import.meta.url);

/** { 'foundations.html': '<main ...' } for every page source in src/pages/university/. */
export const PAGE_SOURCES = Object.fromEntries(readdirSync(folder).filter((file) => file.endsWith('.html')).map((file) => [file, readFileSync(new URL(file, folder), 'utf8')]));

/** The subjects that have a page, with its source. */
export const WRITTEN_SUBJECTS = SUBJECTS.filter((subject) => `${subject.id}.html` in PAGE_SOURCES).map((subject) => ({ ...subject, source: PAGE_SOURCES[`${subject.id}.html`] }));
