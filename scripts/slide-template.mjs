// Writes docs/templates/mathscourses-lesson.potx, the blank template for decks made by hand, from the same code as the
// lesson slides (docs/slide-standards.md). Run it after changing the look: node scripts/slide-template.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writePptx } from './pptx-lib.mjs';

export const TEMPLATE_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'templates', 'mathscourses-lesson.potx');

/** The template's bytes: a title slide and a content slide that say what to put there. */
export const slideTemplate = () => writePptx({
  title: 'Maths Courses lesson slides',
  template: true,
  slides: [
    { layout: 'title', title: 'Topic: lesson title', body: [{ text: 'Course, strand. Lesson 1 of 1.' }] },
    { title: 'By the end you can', body: [{ text: 'do one thing you could not do before', bullet: true }] },
  ],
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(dirname(TEMPLATE_PATH), { recursive: true });
  writeFileSync(TEMPLATE_PATH, slideTemplate());
  console.log(`wrote ${TEMPLATE_PATH}`);
}
