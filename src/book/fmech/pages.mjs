// The non-topic pages of the Further Mechanics course (at /courses/further-mechanics/). Topic pages come from the
// graph in topics.mjs, not from this list. Design: docs/further-mechanics-plan.md, sections 3, 4 and 10.
// Linked from the home page, the Courses page and the A-level Mechanics home page, and in the sitemap (plan section 10,
// batch 10). Like the other books, the pages are indexable; the teacher answer keys are noindex.

const TITLE_TAIL = 'Further Mechanics Course | Maths Courses';

export const FMECH_PAGES = [
  {
    slug: 'courses/further-mechanics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map further mechanics momentum impulse collisions restitution work energy power circular motion elastic strings springs centre of mass',
    book: 'hub',
    title: `Further Mechanics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the mechanics options of A-level Further Mathematics: momentum and collisions, work, energy and power, circular motion, elastic strings, variable forces and centres of mass.',
    canonicalPath: 'courses/further-mechanics/',
  },
  {
    slug: 'courses/further-mechanics/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Further Mechanics Glossary | ${TITLE_TAIL}`,
    description: 'Every term in the Further Mechanics course in plain English, with an example and a warning about common slips.',
  },
  {
    slug: 'courses/further-mechanics/boards',
    searchWords: 'exam boards which topics does my board need AQA Edexcel OCR MEI specification coverage checklist',
    book: 'hub',
    title: `Which topics does my board need? | ${TITLE_TAIL}`,
    description: 'For each exam board, the Further Mechanics topics it needs, in teaching order, with a link to each topic.',
  },
];

export const fmechTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const fmechTopicDescription = (topic) => `Further Mechanics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
